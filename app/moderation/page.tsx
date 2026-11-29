import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ModerationQueue from '@/components/moderation/ModerationQueue'

export default async function ModerationPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  const { data: reports } = await supabase
    .from('reports')
    .select(`
      *,
      reporter:profiles!reports_reporter_id_fkey(username),
      post:posts(id, content, author_id, is_hidden),
      reply:replies(id, content, author_id, is_hidden)
    `)
    .order('created_at', { ascending: false })
    .limit(50)

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-teal-800 dark:text-teal-200">Moderation Queue 🛡️</h1>
        <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
          Review reported content, hide or remove harmful posts, and keep MindSpace safe.
        </p>
      </div>
      <ModerationQueue initialReports={reports ?? []} moderatorId={user.id} />
    </div>
  )
}
