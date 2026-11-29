'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, Badge, EmptyState } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { timeAgo } from '@/lib/utils'
import toast from 'react-hot-toast'

interface ReportItem {
  id: string
  reason: string
  status: string
  created_at: string
  moderator_note: string | null
  reporter?: { username: string } | null
  post?: { id: string; content: string; author_id: string; is_hidden: boolean } | null
  reply?: { id: string; content: string; author_id: string; is_hidden: boolean } | null
}

export default function ModerationQueue({
  initialReports,
  moderatorId,
}: {
  initialReports: ReportItem[]
  moderatorId: string
}) {
  const [reports, setReports] = useState(initialReports)
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const supabase = createClient()

  async function handleAction(report: ReportItem, action: 'hide' | 'dismiss' | 'suspend') {
    setLoadingId(report.id)
    try {
      if (action === 'hide') {
        if (report.post) {
          await supabase.from('posts').update({ is_hidden: true }).eq('id', report.post.id)
        }
        if (report.reply) {
          await supabase.from('replies').update({ is_hidden: true }).eq('id', report.reply.id)
        }
      }

      if (action === 'suspend') {
        const authorId = report.post?.author_id ?? report.reply?.author_id
        if (authorId) {
          await supabase.from('profiles').update({ is_suspended: true }).eq('id', authorId)
        }
        if (report.post) {
          await supabase.from('posts').update({ is_hidden: true }).eq('id', report.post.id)
        }
      }

      const newStatus = action === 'dismiss' ? 'dismissed' : 'resolved'
      await supabase
        .from('reports')
        .update({
          status: newStatus,
          moderator_id: moderatorId,
          moderator_note: notes[report.id] || null,
          resolved_at: new Date().toISOString(),
        })
        .eq('id', report.id)

      setReports(prev => prev.map(r => (r.id === report.id ? { ...r, status: newStatus } : r)))
      toast.success(`Report ${newStatus}`)
    } catch {
      toast.error('Action failed')
    } finally {
      setLoadingId(null)
    }
  }

  if (reports.length === 0) {
    return <EmptyState icon="🛡️" title="All clear!" description="No reports in the queue right now." />
  }

  return (
    <div className="space-y-4">
      {reports.map(r => (
        <Card key={r.id}>
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <Badge variant={r.status === 'pending' ? 'warning' : r.status === 'resolved' ? 'success' : 'default'}>
                {r.status}
              </Badge>
              <span className="text-xs text-gray-400">
                Reported by {r.reporter?.username ?? 'Anonymous'} • {timeAgo(r.created_at)}
              </span>
            </div>

            <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
              Reason: {r.reason}
            </p>

            {(r.post || r.reply) && (
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-xs text-gray-600 dark:text-gray-400">
                &ldquo;{r.post?.content ?? r.reply?.content}&rdquo;
              </div>
            )}

            {r.status === 'pending' && (
              <div className="space-y-2 pt-2">
                <Input
                  placeholder="Moderator note (optional)…"
                  value={notes[r.id] ?? ''}
                  onChange={e => setNotes(prev => ({ ...prev, [r.id]: e.target.value }))}
                />
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="danger" loading={loadingId === r.id} onClick={() => handleAction(r, 'hide')}>
                    Hide Content
                  </Button>
                  <Button size="sm" variant="outline" loading={loadingId === r.id} onClick={() => handleAction(r, 'suspend')}>
                    Suspend Author
                  </Button>
                  <Button size="sm" variant="ghost" loading={loadingId === r.id} onClick={() => handleAction(r, 'dismiss')}>
                    Dismiss
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
