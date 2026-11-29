'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import { Download, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

export default function ExportDeleteSection({ userId }: { userId: string }) {
  const [exporting, setExporting] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  async function handleExport() {
    setExporting(true)
    try {
      const [{ data: checkins }, { data: reflections }] = await Promise.all([
        supabase.from('checkins').select('*').eq('user_id', userId),
        supabase.from('weekly_reflections').select('*').eq('user_id', userId),
      ])
      const blob = new Blob(
        [JSON.stringify({ checkins: checkins ?? [], weekly_reflections: reflections ?? [] }, null, 2)],
        { type: 'application/json' }
      )
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `mindspace-reflections-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('Data exported')
    } catch {
      toast.error('Export failed')
    } finally {
      setExporting(false)
    }
  }

  async function handleDeleteAll() {
    if (!confirm('Delete all your check-ins and reflections? This cannot be undone.')) return
    setDeleting(true)
    try {
      await Promise.all([
        supabase.from('checkins').delete().eq('user_id', userId),
        supabase.from('weekly_reflections').delete().eq('user_id', userId),
      ])
      toast.success('Your reflection data has been deleted')
      router.refresh()
    } catch {
      toast.error('Failed to delete data')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-wrap gap-3 pt-4 border-t border-teal-100 dark:border-teal-900">
      <Button variant="outline" size="sm" onClick={handleExport} loading={exporting}>
        <Download size={14} />
        Export my data
      </Button>
      <Button variant="ghost" size="sm" onClick={handleDeleteAll} loading={deleting} className="text-red-500 hover:bg-red-50">
        <Trash2 size={14} />
        Delete my reflection data
      </Button>
    </div>
  )
}
