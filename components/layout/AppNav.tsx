'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import {
  Home, Users, BookHeart, Calendar, HeartHandshake,
  User, Moon, Sun, Shield, Settings, LogOut, Menu, X
} from 'lucide-react'
import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import type { Profile } from '@/types/database'

const navItems = [
  { href: '/home',    icon: Home,         label: 'Home' },
  { href: '/circles', icon: Users,        label: 'Circles' },
  { href: '/reflect', icon: BookHeart,    label: 'Reflect' },
  { href: '/events',  icon: Calendar,     label: 'Events' },
  { href: '/support', icon: HeartHandshake, label: 'Support' },
]

export default function AppNav({ profile }: { profile: Profile | null }) {
  const pathname = usePathname()
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const supabase = createClient()

  // Close drawer on path change
  useEffect(() => {
    setDrawerOpen(false)
  }, [pathname])

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <>
      {/* Mobile Top Header (with Logo and Menu/Theme toggle) */}
      <header className="md:hidden sticky top-0 left-0 right-0 h-14 bg-white/95 dark:bg-gray-900/95 backdrop-blur border-b border-teal-100 dark:border-teal-900 z-30 px-4 flex items-center justify-between safe-area-top">
        <Link href="/home" className="flex items-center gap-2">
          <span className="text-xl">🌿</span>
          <span className="font-semibold text-teal-700 dark:text-teal-400 text-lg">MindSpace</span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 text-gray-500 hover:text-teal-600 rounded-lg"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            onClick={() => setDrawerOpen(!drawerOpen)}
            className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
            aria-label="Toggle navigation drawer"
          >
            {drawerOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile Slide-out Drawer */}
      {drawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative ml-auto w-64 max-w-[80vw] h-full bg-white dark:bg-gray-900 shadow-2xl p-5 flex flex-col justify-between z-10 border-l border-teal-100 dark:border-teal-900 safe-area-bottom">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-teal-100 dark:border-teal-900 mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{profile?.avatar_emoji ?? '🌱'}</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200 truncate max-w-[130px]">
                    {profile?.username ?? 'Account'}
                  </span>
                </div>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-1">
                {navItems.map(item => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-sm font-medium',
                      pathname.startsWith(item.href)
                        ? 'bg-teal-50 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-teal-50 dark:hover:bg-teal-900/20'
                    )}
                  >
                    <item.icon size={18} />
                    {item.label}
                  </Link>
                ))}

                <Link
                  href="/profile"
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-sm font-medium',
                    pathname.startsWith('/profile')
                      ? 'bg-teal-50 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-teal-50 dark:hover:bg-teal-900/20'
                  )}
                >
                  <User size={18} />
                  My Profile
                </Link>

                {(profile?.role === 'moderator' || profile?.role === 'admin') && (
                  <Link
                    href="/moderation"
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-sm font-medium',
                      pathname.startsWith('/moderation')
                        ? 'bg-amber-50 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-amber-50'
                    )}
                  >
                    <Shield size={18} />
                    Moderation
                  </Link>
                )}

                {profile?.role === 'admin' && (
                  <Link
                    href="/admin"
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-sm font-medium',
                      pathname.startsWith('/admin')
                        ? 'bg-purple-50 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-purple-50'
                    )}
                  >
                    <Settings size={18} />
                    Admin
                  </Link>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-teal-100 dark:border-teal-900 space-y-2">
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="flex items-center gap-3 px-3 py-2 rounded-xl w-full text-gray-600 dark:text-gray-400 hover:bg-teal-50 dark:hover:bg-teal-900/20 text-sm"
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                {theme === 'dark' ? 'Light mode' : 'Dark mode'}
              </button>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-3 px-3 py-2 rounded-xl w-full text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 text-sm font-medium"
              >
                <LogOut size={18} />
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <nav className="hidden md:flex flex-col fixed left-0 top-0 h-full w-64 bg-white dark:bg-gray-900 border-r border-teal-100 dark:border-teal-900 p-4 z-40">
        {/* Logo */}
        <Link href="/home" className="flex items-center gap-2 mb-8 px-2">
          <span className="text-2xl">🌿</span>
          <span className="text-xl font-semibold text-teal-700 dark:text-teal-400">MindSpace</span>
        </Link>

        {/* Nav links */}
        <div className="flex-1 space-y-1">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-sm font-medium',
                pathname.startsWith(item.href)
                  ? 'bg-teal-50 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-teal-50 dark:hover:bg-teal-900/20 hover:text-teal-700'
              )}
            >
              <item.icon size={18} />
              {item.label}
            </Link>
          ))}

          {profile?.role === 'moderator' || profile?.role === 'admin' ? (
            <Link
              href="/moderation"
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-sm font-medium',
                pathname.startsWith('/moderation')
                  ? 'bg-amber-50 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-amber-50 hover:text-amber-700'
              )}
            >
              <Shield size={18} />
              Moderation
            </Link>
          ) : null}

          {profile?.role === 'admin' ? (
            <Link
              href="/admin"
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-sm font-medium',
                pathname.startsWith('/admin')
                  ? 'bg-purple-50 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-purple-50 hover:text-purple-700'
              )}
            >
              <Settings size={18} />
              Admin
            </Link>
          ) : null}
        </div>

        {/* Bottom: profile + theme */}
        <div className="border-t border-teal-100 dark:border-teal-900 pt-4 space-y-1">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl w-full text-gray-600 dark:text-gray-400 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors text-sm"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
          <Link href="/profile" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors text-sm">
            <span className="text-lg">{profile?.avatar_emoji ?? '🌱'}</span>
            <span className="truncate">{profile?.username ?? 'Profile'}</span>
          </Link>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl w-full text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-sm"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </nav>

      {/* Mobile bottom nav bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur border-t border-teal-100 dark:border-teal-900 z-40 safe-area-bottom">
        <div className="flex justify-around items-center h-16 px-1">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center min-w-[50px] py-1 rounded-lg transition-colors',
                pathname.startsWith(item.href)
                  ? 'text-teal-600 dark:text-teal-400 font-semibold'
                  : 'text-gray-500 dark:text-gray-400'
              )}
            >
              <item.icon size={20} />
              <span className="text-[11px] mt-0.5">{item.label}</span>
            </Link>
          ))}
          <Link
            href="/profile"
            className={cn(
              'flex flex-col items-center justify-center min-w-[50px] py-1 rounded-lg transition-colors',
              pathname.startsWith('/profile')
                ? 'text-teal-600 dark:text-teal-400 font-semibold'
                : 'text-gray-500 dark:text-gray-400'
            )}
          >
            <span className="text-xl leading-5">{profile?.avatar_emoji ?? '🌱'}</span>
            <span className="text-[11px] mt-0.5">Me</span>
          </Link>
        </div>
      </nav>
    </>
  )
}
