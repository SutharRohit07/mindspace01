import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminDashboard from '@/components/admin/AdminDashboard'

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  const [{ data: counsellorRequests }, { data: circles }, { data: events }] = await Promise.all([
    supabase
      .from('counsellor_requests')
      .select('*, user:profiles!counsellor_requests_user_id_fkey(username)')
      .order('created_at', { ascending: false })
      .limit(30),
    supabase.from('circles').select('*').order('name'),
    supabase.from('events').select('*').order('event_date', { ascending: false }).limit(20),
  ])

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-teal-800 dark:text-teal-200">Admin Dashboard ⚙️</h1>
        <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
          Manage circles, campus events, and counsellor requests.
        </p>
      </div>
      <AdminDashboard
        userId={user.id}
        initialRequests={counsellorRequests ?? []}
        initialCircles={circles ?? []}
        initialEvents={events ?? []}
      />
    </div>
  )
}
