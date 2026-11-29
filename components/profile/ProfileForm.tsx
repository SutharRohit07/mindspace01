'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { profileUpdateSchema } from '@/lib/validations'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import type { Profile } from '@/types/database'

const AVATAR_EMOJIS = ['🌱', '🌿', '🦋', '🌊', '🌸', '🌞', '🍃', '🌈', '✨', '🌙', '⭐', '🌺']

export default function ProfileForm({ profile, email }: { profile: Profile; email: string }) {
  const [username, setUsername] = useState(profile.username)
  const [avatarEmoji, setAvatarEmoji] = useState(profile.avatar_emoji)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    const parsed = profileUpdateSchema.safeParse({ username, avatar_emoji: avatarEmoji })
    if (!parsed.success) {
      toast.error(parsed.error.errors[0].message)
      return
    }
    setSaving(true)
    const { error } = await supabase
      .from('profiles')
      .update({ username, avatar_emoji: avatarEmoji })
      .eq('id', profile.id)
    if (error) {
      toast.error(error.code === '23505' ? 'Username already taken' : error.message)
    } else {
      toast.success('Profile updated!')
      router.refresh()
    }
    setSaving(false)
  }

  async function handleDeleteAccount() {
    if (!confirm('Are you sure? This will permanently delete your profile, posts, check-ins, and reflections.')) return
    setDeleting(true)
    try {
      await supabase.from('profiles').delete().eq('id', profile.id)
      await supabase.auth.signOut()
      toast.success('Account data deleted')
      router.push('/')
      router.refresh()
    } catch {
      toast.error('Failed to delete account')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5">
          <form onSubmit={handleSave} className="space-y-4">
            <Input label="Email (private)" value={email} disabled />
            <Input
              label="Anonymous Username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              maxLength={20}
              hint="3–20 chars. Letters, numbers, underscores only."
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Avatar Emoji
              </label>
              <div className="flex flex-wrap gap-2">
                {AVATAR_EMOJIS.map(e => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => setAvatarEmoji(e)}
                    className={`text-2xl w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                      avatarEmoji === e
                        ? 'bg-teal-100 dark:bg-teal-900 ring-2 ring-teal-500 scale-110'
                        : 'bg-gray-50 dark:bg-gray-800'
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>
            <Button type="submit" loading={saving} className="w-full">
              Save Changes
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-red-200 dark:border-red-900">
        <CardContent className="p-5">
          <h2 className="font-semibold text-red-600 dark:text-red-400 text-sm mb-1">Danger Zone</h2>
          <p className="text-xs text-gray-500 mb-4">
            Deleting your account removes all your posts, check-ins, reflections, and profile data.
          </p>
          <Button variant="danger" size="sm" onClick={handleDeleteAccount} loading={deleting}>
            Delete My Account
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
