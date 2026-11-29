'use client'

import { useState } from 'react'
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts'
import { format } from 'date-fns'
import type { Checkin } from '@/types/database'

export default function MoodChart({ checkins }: { checkins: Checkin[] }) {
  const [range, setRange] = useState<7 | 30>(7)

  const filtered = range === 7 ? checkins.slice(-7) : checkins.slice(-30)
  const data = filtered.map(c => ({
    date: format(new Date(c.checked_in_at), 'MMM d'),
    mood: c.mood,
  }))

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-medium text-gray-500">Your mood over time</p>
        <div className="flex gap-1 bg-teal-50 dark:bg-teal-950 rounded-lg p-0.5">
          {([7, 30] as const).map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-2.5 py-1 text-xs rounded-md transition-colors ${
                range === r
                  ? 'bg-white dark:bg-gray-900 text-teal-700 dark:text-teal-300 shadow-sm'
                  : 'text-gray-500'
              }`}
            >
              {r}d
            </button>
          ))}
        </div>
      </div>

      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#94a3b8" />
            <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 11 }} stroke="#94a3b8" width={24} />
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #99f6e4',
                fontSize: '12px',
              }}
            />
            <Line
              type="monotone"
              dataKey="mood"
              stroke="#0d9488"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#0d9488' }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
