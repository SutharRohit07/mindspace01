import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

const PROTECTED_ROUTES = ['/home', '/circles', '/reflect', '/events', '/support', '/profile']
const MOD_ROUTES = ['/moderation']
const ADMIN_ROUTES = ['/admin']
const AUTH_ROUTES = ['/', '/auth']

export async function middleware(request: NextRequest) {
  const { supabaseResponse, user, supabase } = await updateSession(request)
  const { pathname } = request.nextUrl

  const isProtected = PROTECTED_ROUTES.some(r => pathname.startsWith(r))
  const isModRoute = MOD_ROUTES.some(r => pathname.startsWith(r))
  const isAdminRoute = ADMIN_ROUTES.some(r => pathname.startsWith(r))

  if (!user) {
    if (isProtected || isModRoute || isAdminRoute) {
      const url = request.nextUrl.clone()
      url.pathname = '/'
      url.searchParams.set('redirect', pathname)
      return NextResponse.redirect(url)
    }
    return supabaseResponse
  }

  // Role-gated routes
  if (isModRoute || isAdminRoute) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, is_suspended')
      .eq('id', user.id)
      .single()

    if (!profile || profile.is_suspended) {
      return NextResponse.redirect(new URL('/home', request.url))
    }

    if (isAdminRoute && profile.role !== 'admin') {
      return NextResponse.redirect(new URL('/home', request.url))
    }

    if (isModRoute && !['moderator', 'admin'].includes(profile.role)) {
      return NextResponse.redirect(new URL('/home', request.url))
    }
  }

  // Redirect logged-in users away from landing
  if (pathname === '/' && user) {
    return NextResponse.redirect(new URL('/home', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
