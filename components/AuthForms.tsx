'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { signUpSchema, signInSchema, resetPasswordSchema } from '@/lib/validations'
import { Input } from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'
import { z } from 'zod'
import Link from 'next/link'

type Mode = 'signin' | 'signup' | 'reset'

const COMMUNITY_GUIDELINES = `MindSpace Community Guidelines

✅ Be kind, supportive, and respectful
✅ Protect anonymity — yours and others'
✅ Share experiences, not unsolicited advice
✅ Reach out to helplines in a crisis (we show them when needed)

❌ No bullying, harassment, or hate speech
❌ No real names or personally identifying info
❌ No medical diagnoses or prescription advice
❌ No spam or promotional content

By joining, you agree to these guidelines. MindSpace supports well-being and does NOT diagnose or replace professional care.`

const AVATAR_EMOJIS = ['🌱', '🌿', '🦋', '🌊', '🌸', '🌞', '🍃', '🌈', '✨', '🌙', '⭐', '🌺']

export default function AuthForms({ searchParams }: { searchParams?: { redirect?: string } }) {
  const [mode, setMode] = useState<Mode>('signin')
  const [loading, setLoading] = useState(false)
  const [showGuidelines, setShowGuidelines] = useState(false)

  // Form state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [avatarEmoji, setAvatarEmoji] = useState('🌱')
  const [agreed, setAgreed] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const supabase = createClient()
  const router = useRouter()

  function validate() {
    try {
      if (mode === 'signin') {
        signInSchema.parse({ email, password })
      } else if (mode === 'signup') {
        signUpSchema.parse({ email, password, username, agreed: agreed as true })
      } else {
        resetPasswordSchema.parse({ email })
      }
      setErrors({})
      return true
    } catch (err) {
      if (err instanceof z.ZodError) {
        const errs: Record<string, string> = {}
        err.errors.forEach(e => { errs[e.path[0] as string] = e.message })
        setErrors(errs)
      }
      return false
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)

    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        const redirect = searchParams?.redirect ?? '/home'
        router.push(redirect)
        router.refresh()
      } else if (mode === 'signup') {
        // Use server-side API route to bypass email rate limits
        const res = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, username, avatar_emoji: avatarEmoji }),
        })
        const result = await res.json()
        if (!res.ok) {
          if (result.error?.includes('username')) {
            setErrors({ username: result.error })
            return
          }
          throw new Error(result.error || 'Sign-up failed')
        }
        // Now sign in with the newly created (and confirmed) account
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({ email, password })
        if (signInError) throw signInError
        // Create profile (using the user's own session, which satisfies RLS)
        if (signInData.user) {
          const { error: profileError } = await supabase.from('profiles').insert({
            id: signInData.user.id,
            username,
            avatar_emoji: avatarEmoji,
            role: 'student',
          })
          if (profileError) {
            if (profileError.code === '23505') {
              setErrors({ username: 'That username is already taken. Please choose another.' })
              return
            }
            console.warn('Profile creation error (non-fatal):', profileError)
          }
        }
        toast.success('Welcome to MindSpace! 🌱')
        router.push('/home')
        router.refresh()
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/callback?next=/profile`,
        })
        if (error) throw error
        toast.success('Check your email for the reset link!')
        setMode('signin')
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-green-50 dark:from-teal-950 dark:via-gray-950 dark:to-green-950 flex flex-col">
      {/* Header */}
      <header className="p-4 sm:p-6 flex items-center gap-2">
        <span className="text-2xl">🌿</span>
        <span className="text-xl font-semibold text-teal-700 dark:text-teal-400">MindSpace</span>
      </header>

      <main className="flex-1 flex items-center justify-center px-3 sm:px-4 py-4 sm:py-8">
        <div className="w-full max-w-4xl grid md:grid-cols-2 gap-6 sm:gap-8 items-center">
          {/* Hero text */}
          <div className="text-center md:text-left">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-teal-800 dark:text-teal-200 mb-3 sm:mb-4 leading-tight">
              A space to<br className="hidden sm:inline" /> breathe, reflect,<br className="hidden sm:inline" /> & connect 🌿
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-base sm:text-lg mb-5 sm:mb-6">
              MindSpace is a voluntary, anonymous community for students — no pressure, no judgment. Explore interests, find support, and grow at your own pace.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4 text-sm text-left">
              {[
                ['🔒', 'Anonymous username only'],
                ['💚', 'Non-judgmental community'],
                ['📔', 'Private mood journal'],
                ['🤝', 'Trusted support network'],
              ].map(([icon, text]) => (
                <div key={text as string} className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <span className="shrink-0">{icon}</span>
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Auth form */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-teal-100 dark:border-teal-900 p-4 sm:p-6 md:p-8">
            {/* Tabs */}
            <div className="flex gap-1 mb-6 bg-teal-50 dark:bg-teal-950 rounded-xl p-1">
              {(['signin', 'signup'] as Mode[]).map(m => (
                <button
                  key={m}
                  onClick={() => { setMode(m); setErrors({}) }}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                    mode === m
                      ? 'bg-white dark:bg-gray-900 text-teal-700 dark:text-teal-300 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {m === 'signin' ? 'Sign In' : 'Join Free'}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {mode === 'signup' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Choose your anonymous username
                    </label>
                    <Input
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      placeholder="e.g. tranquil_fox_42"
                      error={errors.username}
                      hint="3–20 chars. Letters, numbers, underscores only. No real name."
                      maxLength={20}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Pick an avatar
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
                              : 'bg-gray-50 dark:bg-gray-800 hover:bg-teal-50'
                          }`}
                          aria-label={`Select avatar ${e}`}
                          aria-pressed={avatarEmoji === e}
                        >
                          {e}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <Input
                label="Email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                error={errors.email}
                autoComplete={mode === 'signin' ? 'email' : 'email'}
              />

              {mode !== 'reset' && (
                <Input
                  label="Password"
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  error={errors.password}
                  hint={mode === 'signup' ? 'At least 8 characters' : undefined}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                />
              )}

              {mode === 'signup' && (
                <div>
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreed}
                      onChange={e => setAgreed(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      I have read and agree to the{' '}
                      <button
                        type="button"
                        onClick={() => setShowGuidelines(true)}
                        className="text-teal-600 hover:underline"
                      >
                        Community Guidelines
                      </button>
                    </span>
                  </label>
                  {errors.agreed && (
                    <p className="text-xs text-red-600 mt-1">{errors.agreed}</p>
                  )}
                </div>
              )}

              <Button type="submit" loading={loading} className="w-full" size="lg">
                {mode === 'signin' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link'}
              </Button>

              {mode === 'signin' && (
                <button
                  type="button"
                  onClick={() => setMode('reset')}
                  className="w-full text-center text-sm text-teal-600 hover:underline"
                >
                  Forgot password?
                </button>
              )}
              {mode === 'reset' && (
                <button
                  type="button"
                  onClick={() => setMode('signin')}
                  className="w-full text-center text-sm text-gray-500 hover:underline"
                >
                  ← Back to sign in
                </button>
              )}
            </form>

            <p className="text-xs text-center text-gray-500 mt-4">
              MindSpace does not diagnose or replace professional mental health care.
            </p>
          </div>
        </div>
      </main>

      {/* Guidelines modal */}
      {showGuidelines && (
        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          onClick={() => setShowGuidelines(false)}
        >
          <div
            className="bg-white dark:bg-gray-900 rounded-2xl max-w-md w-full p-6 max-h-[80vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold text-teal-800 dark:text-teal-200 mb-4">Community Guidelines</h2>
            <pre className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-sans leading-relaxed">
              {COMMUNITY_GUIDELINES}
            </pre>
            <Button
              onClick={() => { setShowGuidelines(false); setAgreed(true) }}
              className="w-full mt-4"
            >
              I understand — close
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
