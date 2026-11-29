'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Input'
import { timeAgo } from '@/lib/utils'
import { Heart, MessageCircle, Flag, Trash2, Pencil, ChevronDown, ChevronUp } from 'lucide-react'
import { contentFilter, detectCrisis } from '@/lib/safety'
import CrisisBanner from '@/components/ui/CrisisBanner'
import toast from 'react-hot-toast'
import type { Post } from '@/types/database'
import ReportModal from '@/components/circles/ReportModal'

interface PostWithMeta extends Omit<Post, 'author'> {
  author?: { username: string; avatar_emoji: string }
  reaction_count: number
  reply_count: number
  user_reacted: boolean
}

export default function PostCard({
  post,
  currentUserId,
  currentUserRole,
  isMember,
}: {
  post: PostWithMeta
  currentUserId: string
  currentUserRole: string
  isMember: boolean
}) {
  const [reactionCount, setReactionCount] = useState(post.reaction_count)
  const [userReacted, setUserReacted] = useState(post.user_reacted)
  const [showReplies, setShowReplies] = useState(false)
  const [replyText, setReplyText] = useState('')
  const [replies, setReplies] = useState<Array<{
    id: string
    content: string
    created_at: string
    author?: { username: string; avatar_emoji: string }
    reaction_count: number
    user_reacted: boolean
  }>>([])
  const [loadingReplies, setLoadingReplies] = useState(false)
  const [replying, setReplying] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editContent, setEditContent] = useState(post.content)
  const [showReport, setShowReport] = useState(false)
  const [showCrisis, setShowCrisis] = useState(false)
  const [deleted, setDeleted] = useState(false)
  const supabase = createClient()

  const isAuthor = currentUserId === post.author_id
  const isMod = ['moderator', 'admin'].includes(currentUserRole)

  async function toggleReaction() {
    if (userReacted) {
      await supabase.from('reactions').delete().eq('post_id', post.id).eq('user_id', currentUserId)
      setReactionCount(c => c - 1)
      setUserReacted(false)
    } else {
      await supabase.from('reactions').insert({ post_id: post.id, user_id: currentUserId })
      setReactionCount(c => c + 1)
      setUserReacted(true)
    }
  }

  async function loadReplies() {
    setLoadingReplies(true)
    const { data } = await supabase
      .from('replies')
      .select('*, author:profiles!replies_author_id_fkey(username, avatar_emoji)')
      .eq('post_id', post.id)
      .eq('is_hidden', false)
      .order('created_at', { ascending: true })
    
    const { data: rxns } = await supabase
      .from('reactions')
      .select('reply_id, user_id')
      .in('reply_id', (data ?? []).map(r => r.id))

    const rxnMap: Record<string, number> = {}
    const userRxnSet = new Set<string>()
    rxns?.forEach(r => {
      if (r.reply_id) {
        rxnMap[r.reply_id] = (rxnMap[r.reply_id] ?? 0) + 1
        if (r.user_id === currentUserId) userRxnSet.add(r.reply_id)
      }
    })

    setReplies((data ?? []).map(r => ({
      ...r,
      author: r.author as { username: string; avatar_emoji: string } | undefined,
      reaction_count: rxnMap[r.id] ?? 0,
      user_reacted: userRxnSet.has(r.id),
    })))
    setLoadingReplies(false)
  }

  async function handleShowReplies() {
    if (!showReplies) await loadReplies()
    setShowReplies(v => !v)
  }

  async function submitReply() {
    if (!replyText.trim()) return
    const filter = contentFilter(replyText)
    if (filter.blocked) {
      toast.error(filter.reason ?? 'Inappropriate content')
      return
    }
    if (detectCrisis(replyText)) setShowCrisis(true)

    setReplying(true)
    const { error } = await supabase.from('replies').insert({
      post_id: post.id,
      author_id: currentUserId,
      content: replyText.trim(),
    })
    if (error) {
      toast.error('Failed to reply')
    } else {
      setReplyText('')
      toast.success('Reply posted')
      await loadReplies()
      setShowReplies(true)
    }
    setReplying(false)
  }

  async function handleEdit() {
    const { error } = await supabase
      .from('posts')
      .update({ content: editContent, edited_at: new Date().toISOString() })
      .eq('id', post.id)
    if (error) toast.error('Failed to edit')
    else { setEditing(false); toast.success('Post updated') }
  }

  async function handleDelete() {
    if (!confirm('Delete this post?')) return
    const { error } = await supabase.from('posts').delete().eq('id', post.id)
    if (error) toast.error('Failed to delete')
    else { setDeleted(true); toast.success('Post deleted') }
  }

  async function handleModHide() {
    const { error } = await supabase.from('posts').update({ is_hidden: true }).eq('id', post.id)
    if (error) toast.error('Failed')
    else { setDeleted(true); toast.success('Post hidden') }
  }

  if (deleted) return null

  return (
    <>
      {showCrisis && <CrisisBanner />}
      <Card as="article">
        <CardContent className="p-4">
          {/* Author line */}
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">{post.author?.avatar_emoji ?? '🌱'}</span>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {post.author?.username ?? 'Anonymous'}
            </span>
            <span className="text-xs text-gray-400 ml-auto">{timeAgo(post.created_at)}</span>
            {post.edited_at && <span className="text-xs text-gray-400">(edited)</span>}
          </div>

          {/* Content */}
          {editing ? (
            <div className="mb-3">
              <Textarea
                value={editContent}
                onChange={e => setEditContent(e.target.value)}
                rows={3}
                charCount={editContent.length}
                maxCount={2000}
              />
              <div className="flex gap-2 mt-2">
                <Button size="sm" onClick={handleEdit}>Save</Button>
                <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
              </div>
            </div>
          ) : (
            <p className="text-gray-800 dark:text-gray-200 text-sm leading-relaxed mb-3 whitespace-pre-wrap">
              {post.content}
            </p>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 text-sm">
            <button
              onClick={toggleReaction}
              className={`flex items-center gap-1.5 transition-colors ${
                userReacted ? 'text-rose-500' : 'text-gray-400 hover:text-rose-400'
              }`}
              aria-label={userReacted ? 'Remove support heart' : 'Give support heart'}
              aria-pressed={userReacted}
            >
              <Heart size={16} fill={userReacted ? 'currentColor' : 'none'} />
              <span>{reactionCount}</span>
            </button>

            <button
              onClick={handleShowReplies}
              className="flex items-center gap-1.5 text-gray-400 hover:text-teal-600 transition-colors"
            >
              <MessageCircle size={16} />
              <span>{post.reply_count}</span>
              {showReplies ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>

            <div className="ml-auto flex items-center gap-2">
              {isAuthor && !editing && (
                <>
                  <button onClick={() => setEditing(true)} className="text-gray-400 hover:text-teal-600 p-1" aria-label="Edit post">
                    <Pencil size={14} />
                  </button>
                  <button onClick={handleDelete} className="text-gray-400 hover:text-red-500 p-1" aria-label="Delete post">
                    <Trash2 size={14} />
                  </button>
                </>
              )}
              {isMod && !isAuthor && (
                <button onClick={handleModHide} className="text-xs text-amber-500 hover:text-amber-600">Hide</button>
              )}
              {!isAuthor && (
                <button onClick={() => setShowReport(true)} className="text-gray-400 hover:text-orange-500 p-1" aria-label="Report post">
                  <Flag size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Replies section */}
          {showReplies && (
            <div className="mt-4 pl-4 border-l-2 border-teal-100 dark:border-teal-900 space-y-3">
              {loadingReplies && <p className="text-xs text-gray-400">Loading replies…</p>}
              {replies.map(reply => (
                <div key={reply.id} className="text-sm">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-sm">{reply.author?.avatar_emoji ?? '🌱'}</span>
                    <span className="font-medium text-gray-700 dark:text-gray-300 text-xs">
                      {reply.author?.username ?? 'Anonymous'}
                    </span>
                    <span className="text-xs text-gray-400 ml-auto">{timeAgo(reply.created_at)}</span>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                    {reply.content}
                  </p>
                </div>
              ))}
              {isMember && (
                <div className="pt-2">
                  <Textarea
                    placeholder="Write a supportive reply…"
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    rows={2}
                    charCount={replyText.length}
                    maxCount={1000}
                  />
                  <Button
                    size="sm"
                    onClick={submitReply}
                    loading={replying}
                    disabled={!replyText.trim()}
                    className="mt-2"
                  >
                    Reply
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {showReport && (
        <ReportModal
          postId={post.id}
          reporterId={currentUserId}
          onClose={() => setShowReport(false)}
        />
      )}
    </>
  )
}
