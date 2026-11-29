import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, EmptyState } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Card'
import { Users } from 'lucide-react'
import { CIRCLE_COLORS } from '@/lib/utils'
import JoinLeaveButton from '@/components/circles/JoinLeaveButton'

export default async function CirclesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  const { data: circles } = await supabase
    .from('circles')
    .select('*')
    .eq('is_active', true)
    .order('name')

  const { data: memberships } = await supabase
    .from('circle_members')
    .select('circle_id')
    .eq('user_id', user.id)

  const memberSet = new Set(memberships?.map(m => m.circle_id) ?? [])

  const { data: memberCounts } = await supabase
    .from('circle_members')
    .select('circle_id')

  const countMap: Record<string, number> = {}
  memberCounts?.forEach(m => {
    countMap[m.circle_id] = (countMap[m.circle_id] ?? 0) + 1
  })

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-teal-800 dark:text-teal-200">Interest Circles</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Join communities that resonate with you. Posts are anonymous — only your username is shown.
        </p>
      </div>

      {!circles || circles.length === 0 ? (
        <EmptyState icon="🌿" title="No circles yet" description="Check back soon — your admin will set things up." />
      ) : (
        <div className="grid gap-4">
          {circles.map(circle => {
            const isMember = memberSet.has(circle.id)
            const count = countMap[circle.id] ?? 0
            const colorClass = CIRCLE_COLORS[circle.color] ?? CIRCLE_COLORS.teal

            return (
              <Card key={circle.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${colorClass} border`}>
                      {circle.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h2 className="font-semibold text-gray-800 dark:text-gray-200">{circle.name}</h2>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">{circle.description}</p>
                        </div>
                        <div className="flex flex-col items-end gap-2 shrink-0">
                          {isMember && <Badge variant="success">Joined</Badge>}
                          <span className="flex items-center gap-1 text-xs text-gray-400">
                            <Users size={12} />
                            {count}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mt-3">
                        <JoinLeaveButton circleId={circle.id} isMember={isMember} userId={user.id} />
                        {isMember && (
                          <Link
                            href={`/circles/${circle.id}`}
                            className="text-sm text-teal-600 hover:underline"
                          >
                            View posts →
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
