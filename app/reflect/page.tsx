import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import CheckinForm from '@/components/reflect/CheckinForm'
import ReflectionForm from '@/components/reflect/ReflectionForm'
import MoodChart from '@/components/reflect/MoodChart'
import { Card, CardContent } from '@/components/ui/Card'
import { getWeekStart } from '@/lib/utils'
import { format } from 'date-fns'
import ExportDeleteSection from '@/components/reflect/ExportDeleteSection'

export default async function ReflectPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  const today = format(new Date(), 'yyyy-MM-dd')
  const weekStart = getWeekStart()

  // Today's check-in
  const { data: todayCheckin } = await supabase
    .from('checkins')
    .select('*')
    .eq('user_id', user.id)
    .eq('checked_in_at', today)
    .single()

  // Last 30 days check-ins for chart
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const { data: checkins } = await supabase
    .from('checkins')
    .select('*')
    .eq('user_id', user.id)
    .gte('checked_in_at', format(thirtyDaysAgo, 'yyyy-MM-dd'))
    .order('checked_in_at', { ascending: true })

  // This week's reflection
  const { data: weekReflection } = await supabase
    .from('weekly_reflections')
    .select('*')
    .eq('user_id', user.id)
    .eq('week_start', weekStart)
    .single()

  // All reflections for timeline
  const { data: allReflections } = await supabase
    .from('weekly_reflections')
    .select('*')
    .eq('user_id', user.id)
    .order('week_start', { ascending: false })
    .limit(10)

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-teal-800 dark:text-teal-200">Reflect & Grow 📔</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Everything here is private — only you can see it. No streaks, no comparisons.
        </p>
      </div>

      {/* Today's check-in */}
      <section aria-labelledby="checkin-heading" className="mb-6">
        <h2 id="checkin-heading" className="text-sm font-semibold text-gray-500 dark:text-gray-500 uppercase tracking-wide mb-3">
          Today&apos;s Check-in
        </h2>
        <CheckinForm
          userId={user.id}
          existingCheckin={todayCheckin ?? null}
          today={today}
        />
      </section>

      {/* Mood chart */}
      {checkins && checkins.length > 1 && (
        <section aria-labelledby="chart-heading" className="mb-6">
          <h2 id="chart-heading" className="text-sm font-semibold text-gray-500 dark:text-gray-500 uppercase tracking-wide mb-3">
            Mood Trend
          </h2>
          <Card>
            <CardContent className="p-4">
              <MoodChart checkins={checkins} />
              <MoodInsights checkins={checkins} />
            </CardContent>
          </Card>
        </section>
      )}

      {/* Weekly reflection */}
      <section aria-labelledby="reflection-heading" className="mb-6">
        <h2 id="reflection-heading" className="text-sm font-semibold text-gray-500 dark:text-gray-500 uppercase tracking-wide mb-3">
          This Week&apos;s Reflection
        </h2>
        <ReflectionForm
          userId={user.id}
          weekStart={weekStart}
          existing={weekReflection ?? null}
        />
      </section>

      {/* Growth timeline */}
      {allReflections && allReflections.length > 0 && (
        <section aria-labelledby="timeline-heading" className="mb-6">
          <h2 id="timeline-heading" className="text-sm font-semibold text-gray-500 dark:text-gray-500 uppercase tracking-wide mb-3">
            Growth Timeline
          </h2>
          <div className="space-y-3">
            {allReflections.filter(r => r.went_okay || r.small_try).map(r => (
              <Card key={r.id}>
                <CardContent className="p-4">
                  <p className="text-xs text-gray-400 mb-2">Week of {r.week_start}</p>
                  {r.went_okay && (
                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">
                      ✅ {r.went_okay}
                    </p>
                  )}
                  {r.small_try && (
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      🌱 {r.small_try}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Export/Delete */}
      <ExportDeleteSection userId={user.id} />
    </div>
  )
}

function MoodInsights({ checkins }: { checkins: Array<{ mood: number; tags: string[] }> }) {
  if (checkins.length < 3) return null

  // Find which tags correlate with better moods
  const tagMoods: Record<string, number[]> = {}
  checkins.forEach(c => {
    c.tags.forEach(tag => {
      if (!tagMoods[tag]) tagMoods[tag] = []
      tagMoods[tag].push(c.mood)
    })
  })

  const tagAvgs = Object.entries(tagMoods)
    .filter(([, moods]) => moods.length >= 2)
    .map(([tag, moods]) => ({ tag, avg: moods.reduce((a, b) => a + b, 0) / moods.length }))
    .sort((a, b) => b.avg - a.avg)

  const bestTag = tagAvgs[0]
  const worstTag = tagAvgs[tagAvgs.length - 1]

  if (!bestTag) return null

  return (
    <div className="mt-3 pt-3 border-t border-teal-50 dark:border-teal-900">
      <p className="text-xs text-gray-500 dark:text-gray-500 mb-1 font-medium">Gentle insights</p>
      {bestTag.avg >= 3.5 && (
        <p className="text-xs text-teal-700 dark:text-teal-400">
          💚 Days tagged <strong>{bestTag.tag}</strong> tend to feel better for you.
        </p>
      )}
      {worstTag && worstTag.avg <= 2.5 && worstTag.tag !== bestTag.tag && (
        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
          📌 You often log lower mood with <strong>{worstTag.tag}</strong>. That&apos;s worth noticing.
        </p>
      )}
    </div>
  )
}
