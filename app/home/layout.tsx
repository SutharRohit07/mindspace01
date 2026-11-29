import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AppNav from '@/components/layout/AppNav'
import type { Profile } from '@/types/database'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return (
    <div className="min-h-screen bg-teal-50/30 dark:bg-gray-950">
      <AppNav profile={profile as Profile | null} />
      <main className="md:ml-64 pt-2 md:pt-0 pb-24 md:pb-8 min-h-screen">
        {children}
      </main>
    </div>
  )
}
