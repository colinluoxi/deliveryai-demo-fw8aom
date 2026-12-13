import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import type { useJianpuProgress } from '@/hooks/useJianpuProgress'
import type { JianpuModule, JianpuLevel } from '@/types'

interface ProgressViewProps {
  progress: ReturnType<typeof useJianpuProgress>
  onBack: () => void
}

const MODULE_LABELS: Record<JianpuModule, string> = {
  'sight-reading': 'jianpu.sight.title',
  'ear-training': 'jianpu.ear.title',
  'rhythm': 'jianpu.rhythm.title',
}

const LEVEL_LABELS: Record<JianpuLevel, string> = {
  beginner: 'jianpu.common.level_beginner',
  primary: 'jianpu.common.level_primary',
  advanced: 'jianpu.common.level_advanced',
}

export function ProgressView({ progress }: ProgressViewProps) {
  const { t } = useTranslation()
  const { records, summary, storageAvailable, clearRecords } = progress
  const [confirmOpen, setConfirmOpen] = useState(false)

  const handleClear = () => {
    clearRecords()
    setConfirmOpen(false)
  }

  const formatDate = (iso: string): string => {
    try {
      const d = new Date(iso)
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' ' +
        d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    } catch {
      return iso
    }
  }

  const formatDuration = (sec: number): string => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  return (
    <div className="mx-auto max-w-3xl animate-rise px-4 py-6">
      {/* 概览 */}
      <div className="mb-6 rounded-2xl bg-charcoal-900 p-5 shadow-card">
        <h3 className="mb-4 text-base font-semibold text-white">{t('jianpu.progress.overview')}</h3>
        {summary.totalPractice === 0 ? (
          <p className="text-sm text-white/40">{t('jianpu.home.no_records')}</p>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="text-2xl font-extrabold text-white">{summary.totalPractice}</div>
              <div className="mt-1 text-xs text-white/40">{t('jianpu.home.total_practice')}</div>
            </div>
            <div>
              <div className="text-2xl font-extrabold text-amber-400">{summary.avgAccuracy}%</div>
              <div className="mt-1 text-xs text-white/40">{t('jianpu.home.avg_accuracy')}</div>
            </div>
            <div>
              <div className="text-2xl font-extrabold text-white">{summary.perfectCount}</div>
              <div className="mt-1 text-xs text-white/40">{t('jianpu.home.perfect_count')}</div>
            </div>
          </div>
        )}
        {!storageAvailable && (
          <p className="mt-3 text-xs text-amber-400">⚠ {t('jianpu.degrade.storage_unavailable')}</p>
        )}
      </div>

      {/* 清除按钮 */}
      {records.length > 0 && (
        <div className="mb-4 flex justify-end">
          <Button variant="outline" size="sm" onClick={() => setConfirmOpen(true)}>
            <Trash2 size={15} /> {t('jianpu.progress.clear')}
          </Button>
        </div>
      )}

      {/* 历史记录列表 */}
      {records.length === 0 ? (
        <div className="rounded-3xl border border-charcoal-900/5 bg-white p-8 text-center shadow-card">
          <p className="text-sm text-charcoal-500">{t('jianpu.progress.empty')}</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {records.map((r, i) => (
            <div key={i} className="rounded-2xl border border-charcoal-900/5 bg-white p-4 shadow-card">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${
                    r.accuracy >= 80 ? 'bg-green-50 text-green-600'
                    : r.accuracy >= 60 ? 'bg-amber-100 text-amber-500'
                    : 'bg-chili-50 text-chili-500'
                  }`}>
                    {r.accuracy}%
                  </span>
                  <div>
                    <p className="font-semibold text-charcoal-900">{t(MODULE_LABELS[r.module])}</p>
                    <p className="text-xs text-charcoal-500">{t(LEVEL_LABELS[r.level])} · {formatDate(r.finishedAt)}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-charcoal-900">{r.correct}/{r.total}</p>
                  <p className="text-xs text-charcoal-500">{formatDuration(r.durationSec)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 清除确认弹窗 */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent title={t('jianpu.progress.clear_confirm_title')}>
          <p className="mt-4 text-sm text-charcoal-700">{t('jianpu.progress.clear_confirm_desc')}</p>
          <div className="mt-6 flex gap-3">
            <Button variant="outline" onClick={() => setConfirmOpen(false)} className="flex-1">{t('jianpu.progress.cancel')}</Button>
            <Button onClick={handleClear} className="flex-1">{t('jianpu.progress.confirm_clear')}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
