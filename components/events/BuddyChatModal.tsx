'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { X, Send } from 'lucide-react'
import { timeAgo } from '@/lib/utils'
import { contentFilter } from '@/lib/safety'
import toast from 'react-hot-toast'

interface Msg {
  id: string
  sender_id: string
  content: string
  created_at: string
}

export default function BuddyChatModal({
  buddyRequestId,
  userId,
  eventTitle,
  onClose,
}: {
  buddyRequestId: string
  userId: string
  eventTitle: string
  onClose: () => void
}) {
  const [messages, setMessages] = useState<Msg[]>([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('buddy_messages')
        .select('*')
        .eq('buddy_request_id', buddyRequestId)
        .order('created_at', { ascending: true })
      setMessages(data ?? [])
    }
    load()

    const channel = supabase
      .channel(`buddy:${buddyRequestId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'buddy_messages', filter: `buddy_request_id=eq.${buddyRequestId}` },
        payload => {
          setMessages(prev => [...prev, payload.new as Msg])
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [buddyRequestId, supabase])

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim()) return

    const filter = contentFilter(text)
    if (filter.blocked) {
      toast.error(filter.reason ?? 'Inappropriate content')
      return
    }

    setSending(true)
    const { error } = await supabase.from('buddy_messages').insert({
      buddy_request_id: buddyRequestId,
      sender_id: userId,
      content: text.trim(),
    })
    if (error) toast.error('Failed to send')
    else setText('')
    setSending(false)
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white dark:bg-gray-900 rounded-2xl max-w-md w-full flex flex-col max-h-[75vh] shadow-xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-teal-100 dark:border-teal-900">
          <div>
            <h3 className="font-semibold text-gray-800 dark:text-gray-200 text-sm">Anonymous Buddy Chat 🤝</h3>
            <p className="text-xs text-gray-500 truncate">{eventTitle}</p>
          </div>
          <button onClick={onClose} aria-label="Close chat" className="text-gray-400 hover:text-gray-600">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <p className="text-xs text-center text-gray-400 py-8">
              Say hello to your event buddy! Your identity stays anonymous.
            </p>
          ) : (
            messages.map(m => {
              const isMe = m.sender_id === userId
              return (
                <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${
                      isMe
                        ? 'bg-teal-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200'
                    }`}
                  >
                    {m.content}
                  </div>
                  <span className="text-[10px] text-gray-400 mt-0.5">{timeAgo(m.created_at)}</span>
                </div>
              )
            })
          )}
        </div>

        <form onSubmit={handleSend} className="p-3 border-t border-teal-100 dark:border-teal-900 flex gap-2">
          <div className="flex-1">
            <Input
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Write a message…"
              maxLength={500}
            />
          </div>
          <Button type="submit" size="sm" loading={sending} disabled={!text.trim()} aria-label="Send message">
            <Send size={14} />
          </Button>
        </form>
      </div>
    </div>
  )
}
