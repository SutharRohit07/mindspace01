import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/Card'
import { Users, BookHeart, Calendar, HeartHandshake, ArrowRight } from 'lucide-react'

const steps = [
  {
    step: 1,
    icon: Users,
    emoji: '🌿',
    title: 'Explore Circles',
    description: 'Find communities around your interests — creative arts, career prep, life transitions and more.',
    href: '/circles',
    color: 'bg-teal-50 dark:bg-teal-900/30 border-teal-100 dark:border-teal-800',
    iconColor: 'text-teal-600 dark:text-teal-400',
  },
  {
    step: 2,
    icon: BookHeart,
    emoji: '📔',
    title: 'Reflect & Track',
    description: 'Log your mood, jot a private note, and gently see how you\'ve been doing over time.',
    href: '/reflect',
    color: 'bg-green-50 dark:bg-green-900/30 border-green-100 dark:border-green-800',
    iconColor: 'text-green-600 dark:text-green-400',
  },
  {
    step: 3,
    icon: Calendar,
    emoji: '🎯',
    title: 'Join Events',
    description: 'Campus challenges, group projects, and wellness events. Find a buddy to join with.',
    href: '/events',
    color: 'bg-blue-50 dark:bg-blue-900/30 border-blue-100 dark:border-blue-800',
    iconColor: 'text-blue-600 dark:text-blue-400',
  },
  {
    step: 4,
    icon: HeartHandshake,
    emoji: '💚',
    title: 'Get Support',
    description: 'Verified helplines, campus counsellors, and a guide on how to support a friend.',
    href: '/support',
    color: 'bg-purple-50 dark:bg-purple-900/30 border-purple-100 dark:border-purple-800',
    iconColor: 'text-purple-600 dark:text-purple-400',
  },
]

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/')

  const { data: profile } = await supabase
    .from('profiles')
    .select('username, avatar_emoji')
    .eq('id', user.id)
    .single()

  const { data: circles } = await supabase
    .from('circles')
    .select('id, name, icon')
    .eq('is_active', true)
    .limit(3)

  const { data: upcomingEvents } = await supabase
    .from('events')
    .select('id, title, event_date, event_type')
    .eq('is_active', true)
    .gte('event_date', new Date().toISOString())
    .order('event_date', { ascending: true })
    .limit(2)

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Greeting */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-teal-800 dark:text-teal-200">
          {greeting}, {profile?.avatar_emoji} {profile?.username ?? 'friend'} 👋
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          How are you today? MindSpace is here whenever you need it.
        </p>
      </div>

      {/* Quick check-in CTA */}
      <Link href="/reflect" className="block mb-6">
        <div className="bg-gradient-to-r from-teal-500 to-green-500 rounded-2xl p-5 text-white hover:shadow-lg transition-shadow">
          <p className="text-sm opacity-90 mb-1">Today&apos;s check-in</p>
          <p className="text-lg font-semibold">How are you feeling right now? →</p>
          <p className="text-sm opacity-80 mt-1">Private and only visible to you</p>
        </div>
      </Link>

      {/* 4 steps */}
      <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">What would you like to do?</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        {steps.map(step => (
          <Link key={step.href} href={step.href}>
            <Card className={`h-full border hover:shadow-md transition-all hover:-translate-y-0.5 ${step.color}`}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{step.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      <h3 className="font-semibold text-sm text-gray-800 dark:text-gray-200">{step.title}</h3>
                      <ArrowRight size={12} className="text-gray-400 shrink-0" />
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">{step.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick links: circles & events */}
      {circles && circles.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Interest Circles</h2>
            <Link href="/circles" className="text-xs text-teal-600 hover:underline">View all</Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {circles.map(c => (
              <Link
                key={c.id}
                href={`/circles/${c.id}`}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-gray-900 rounded-full text-sm border border-teal-100 dark:border-teal-900 hover:border-teal-300 hover:shadow-sm transition-all"
              >
                <span>{c.icon}</span>
                <span className="text-gray-700 dark:text-gray-300">{c.name}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {upcomingEvents && upcomingEvents.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Upcoming Events</h2>
            <Link href="/events" className="text-xs text-teal-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-2">
            {upcomingEvents.map(e => (
              <Link key={e.id} href="/events">
                <Card className="hover:shadow-sm transition-shadow">
                  <CardContent className="p-3 flex items-center gap-3">
                    <span className="text-xl">
                      {e.event_type === 'challenge' ? '🎯' : e.event_type === 'group_project' ? '👥' : '📅'}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{e.title}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(e.event_date).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <p className="text-xs text-center text-gray-400 dark:text-gray-600 mt-8">
        MindSpace supports well-being and does not diagnose or replace professional care.
      </p>
    </div>
  )
}
