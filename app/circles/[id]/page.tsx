import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { CIRCLE_COLORS, timeAgo } from '@/lib/utils'
import { Card, CardContent, EmptyState } from '@/components/ui/Card'
import PostComposer from '@/components/circles/PostComposer'
import PostCard from '@/components/circles/PostCard'
import Link from 'next/link'
import { ArrowLeft, Users } from 'lucide-react'
import Button from '@/components/ui/Button'

export default async function CirclePage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  const { data: circle } = await supabase
    .from('circles')
    .select('*')
    .eq('id', params.id)
    .eq('is_active', true)
    .single()

  if (!circle) notFound()

  const { data: membership } = await supabase
    .from('circle_members')
    .select('id')
    .eq('circle_id', params.id)
    .eq('user_id', user.id)
    .single()

  const isMember = !!membership

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const { data: posts } = await supabase
    .from('posts')
    .select(`
      *,
      author:profiles!posts_author_id_fkey(username, avatar_emoji)
    `)
    .eq('circle_id', params.id)
    .eq('is_hidden', false)
    .order('created_at', { ascending: false })
    .limit(50)

  // Get reaction counts and user reactions
  const postIds = posts?.map(p => p.id) ?? []
  let reactionMap: Record<string, number> = {}
  let userReactionSet = new Set<string>()
  let replyCountMap: Record<string, number> = {}

  if (postIds.length > 0) {
    const { data: reactions } = await supabase
      .from('reactions')
      .select('post_id, user_id')
      .in('post_id', postIds)

    reactions?.forEach(r => {
      if (r.post_id) {
        reactionMap[r.post_id] = (reactionMap[r.post_id] ?? 0) + 1
        if (r.user_id === user.id) userReactionSet.add(r.post_id)
      }
    })

    const { data: replies } = await supabase
      .from('replies')
      .select('post_id')
      .in('post_id', postIds)
      .eq('is_hidden', false)

    replies?.forEach(r => {
      replyCountMap[r.post_id] = (replyCountMap[r.post_id] ?? 0) + 1
    })
  }

  const colorClass = CIRCLE_COLORS[circle.color] ?? CIRCLE_COLORS.teal

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <Link href="/circles" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-teal-600 mb-4">
          <ArrowLeft size={14} />
          All circles
        </Link>
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl ${colorClass} border`}>
            {circle.icon}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-teal-800 dark:text-teal-200">{circle.name}</h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm">{circle.description}</p>
          </div>
        </div>
      </div>

      {/* Join prompt if not member */}
      {!isMember ? (
        <Card className="mb-6">
          <CardContent className="p-5 text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-4">Join this circle to post and reply.</p>
            <Link href="/circles">
              <Button>Browse Circles</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <PostComposer circleId={params.id} userId={user.id} />
      )}

      {/* Posts */}
      {!posts || posts.length === 0 ? (
        <EmptyState
          icon="💬"
          title="No posts yet"
          description={isMember ? "Be the first to share something with this circle!" : "Join to see and create posts."}
        />
      ) : (
        <div className="space-y-4">
          {posts.map(post => (
            <PostCard
              key={post.id}
              post={{
                ...post,
                reaction_count: reactionMap[post.id] ?? 0,
                reply_count: replyCountMap[post.id] ?? 0,
                user_reacted: userReactionSet.has(post.id),
                author: post.author as { username: string; avatar_emoji: string } | undefined,
              }}
              currentUserId={user.id}
              currentUserRole={profile?.role ?? 'student'}
              isMember={isMember}
            />
          ))}
        </div>
      )}
    </div>
  )
}
