import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ProfileForm from '@/components/profile/ProfileForm'
import type { Profile } from '@/types/database'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/')

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-teal-800 dark:text-teal-200 mb-2">Your Profile</h1>
      <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">
        Only your anonymous username and avatar are shown to others.
      </p>
      <ProfileForm profile={profile as Profile} email={user.email ?? ''} />
    </div>
  )
}
