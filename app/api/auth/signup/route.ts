import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

/**
 * Server-side signup route that uses the service-role key to create users.
 * This bypasses the email rate limit entirely because:
 *   1. admin.createUser() doesn't send confirmation emails
 *   2. We set email_confirm: true so the user is immediately verified
 *
 * The profile row is created by the client after sign-in.
 */
export async function POST(req: NextRequest) {
  try {
    const { email, password, username, avatar_emoji } = await req.json()

    // Validate inputs
    if (!email || !password || !username) {
      return NextResponse.json(
        { error: 'Email, password, and username are required' },
        { status: 400 }
      )
    }

    // Create admin client with service-role key (server-side only)
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    // Create the user with admin API — no confirmation email sent, no rate limit
    const { data: userData, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // auto-confirm, no email sent
      user_metadata: { username, avatar_emoji: avatar_emoji || '🌱' },
    })

    if (createError) {
      // Handle duplicate email
      if (createError.message?.includes('already been registered') || createError.message?.includes('already exists')) {
        return NextResponse.json(
          { error: 'An account with this email already exists. Try signing in instead.' },
          { status: 409 }
        )
      }
      console.error('Admin createUser error:', createError)
      return NextResponse.json({ error: createError.message }, { status: 400 })
    }

    if (!userData.user) {
      return NextResponse.json({ error: 'User creation failed' }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      user: { id: userData.user.id, email: userData.user.email },
    })
  } catch (err) {
    console.error('Signup route error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
