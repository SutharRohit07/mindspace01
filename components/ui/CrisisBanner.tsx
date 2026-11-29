'use client'

import { Phone, AlertTriangle, X } from 'lucide-react'
import { useState } from 'react'

export default function CrisisBanner() {
  const [dismissed, setDismissed] = useState(false)
  if (dismissed) return null

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-lg z-50 animate-slide-up"
    >
      <div className="bg-teal-50 dark:bg-teal-950 border-2 border-teal-400 dark:border-teal-600 rounded-2xl p-4 shadow-xl">
        <div className="flex items-start gap-3">
          <div className="shrink-0 w-9 h-9 bg-teal-100 dark:bg-teal-900 rounded-full flex items-center justify-center">
            <HeartIcon />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-teal-800 dark:text-teal-200 text-sm mb-1">
              We&apos;re here with you 💚
            </p>
            <p className="text-xs text-teal-700 dark:text-teal-300 mb-3">
              It sounds like things might be really hard right now. That&apos;s okay — you don&apos;t have to go through this alone.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <a
                href="tel:14416"
                className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg px-3 py-2 text-xs font-medium transition-colors"
              >
                <Phone size={12} />
                Tele-MANAS 14416
              </a>
              <a
                href="tel:1800-599-0019"
                className="flex items-center gap-2 bg-white dark:bg-teal-900 border border-teal-300 dark:border-teal-700 text-teal-700 dark:text-teal-300 rounded-lg px-3 py-2 text-xs font-medium transition-colors hover:bg-teal-50"
              >
                <Phone size={12} />
                KIRAN: 1800-599-0019
              </a>
            </div>
            <p className="text-xs text-teal-600 dark:text-teal-400 mt-2 text-center">
              This is not a diagnosis. These lines are free and confidential.
            </p>
          </div>
          <button
            onClick={() => setDismissed(true)}
            aria-label="Dismiss"
            className="shrink-0 text-teal-500 hover:text-teal-700 dark:hover:text-teal-300"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-teal-600 dark:text-teal-400">
      <path
        d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z"
        fill="currentColor"
      />
    </svg>
  )
}
