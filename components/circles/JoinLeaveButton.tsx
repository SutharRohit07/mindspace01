'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

export default function JoinLeaveButton({
  circleId,
  isMember,
  userId,
}: {
  circleId: string
  isMember: boolean
  userId: string
}) {
  const [loading, setLoading] = useState(false)
  const [joined, setJoined] = useState(isMember)
  const router = useRouter()
  const supabase = createClient()

  async function handleToggle() {
    setLoading(true)
    try {
      if (joined) {
        const { error } = await supabase
          .from('circle_members')
          .delete()
          .eq('circle_id', circleId)
          .eq('user_id', userId)
        if (error) throw error
        setJoined(false)
        toast.success('Left the circle')
      } else {
        const { error } = await supabase
          .from('circle_members')
          .insert({ circle_id: circleId, user_id: userId })
        if (error) throw error
        setJoined(true)
        toast.success('Joined the circle! 🌿')
      }
      router.refresh()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      onClick={handleToggle}
      loading={loading}
      variant={joined ? 'outline' : 'primary'}
      size="sm"
    >
      {joined ? 'Leave' : 'Join'}
    </Button>
  )
}
