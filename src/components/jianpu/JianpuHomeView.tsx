import { useTranslation } from 'react-i18next'
import { BookOpen, Ear, Music, TrendingUp } from 'lucide-react'
import type { JianpuPage } from '@/types'
import type { useJianpuProgress } from '@/hooks/useJianpuProgress'

interface JianpuHomeViewProps {
  navigate: (page: JianpuPage) => void
  progress: ReturnType<typeof useJianpuProgress>
  isAudioAvailable: boolean
}

export function JianpuHomeView({ navigate, progress, isAudioAvailable }: JianpuHomeViewProps) {
  const { t } = useTranslation()
  const { summary, storageAvailable } = progress

  const modules = [
    { id: 'basics' as const, icon: BookOpen, title: t('jianpu.home.basics_title'), desc: t('jianpu.home.basics_desc'), color: 'bg-chili-50', textColor: 'text-chili-600', disabled: false },
    { id: 'sight-reading' as const, icon: Music, title: t('jianpu.home.sight_title'), desc: t('jianpu.home.sight_desc'), color: 'bg-amber-100', textColor: 'text-amber-500', disabled: false },
    { id: 'ear-training' as const, icon: Ear, title: t('jianpu.home.ear_title'), desc: t('jianpu.home.ear_desc'), color: 'bg-green-50', textColor: 'text-green-600', disabled: !isAudioAvailable },
    { id: 'rhythm' as const, icon: Music, title: t('jianpu.home.rhythm_title'), desc: t('jianpu.home.rhythm_desc'), color: 'bg-rice-200', textColor: 'text-charcoal-700', disabled: !isAudioAvailable },
  ]

  return (
    <div className="mx-auto max-w-3xl animate-rise px-4 py-6">
      {/* 欢迎语 */}
      <div className="mb-6">
        <h2 className="mb-2 text-3xl font-extrabold text-charcoal-900">{t('jianpu.home.welcome')}</h2>
        <p className="text-sm text-charcoal-500">{t('jianpu.home.subtitle')}</p>
      </div>

      {/* 进度概览 */}
      <div className="mb-6 rounded-2xl bg-charcoal-900 p-5 shadow-card">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">{t('jianpu.home.progress_title')}</h3>
          <button onClick={() => navigate('progress')} className="text-xs text-white/60 transition hover:text-white">{t('jianpu.home.view_detail')}</button>
        </div>
        {summary.totalPractice === 0 ? (
          <p className="text-sm text-white/40">{t('jianpu.home.no_records')}</p>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="text-2xl font-extrabold text-white">{summary.totalPractice}</div>
              <div className="mt-1 text-xs text-white/40">{t('jianpu.home.total_practice')}</div>
            </div>
            <div>
              <div className="text-2xl font-extrabold text-amber-400">{summary.avgAccuracy}<span className="text-sm">%</span></div>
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

      {/* 功能模块 */}
      <div className="mb-6 grid grid-cols-2 gap-4">
        {modules.map(m => {
          const Icon = m.icon
          return (
            <button
              key={m.id}
              onClick={() => !m.disabled && navigate(m.id)}
              disabled={m.disabled}
              className={`rounded-2xl p-5 text-left transition-all ${m.color} ${m.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:shadow-card'}`}
            >
              <Icon size={28} className={`mb-3 ${m.textColor}`} />
              <div className={`mb-1 font-bold text-base ${m.textColor}`}>{m.title}</div>
              <div className="text-xs text-charcoal-500">{m.desc}</div>
              {m.disabled && <div className="mt-2 text-xs text-chili-500">⚠ {t('jianpu.degrade.audio_unavailable')}</div>}
            </button>
          )
        })}
      </div>

      {/* 进度入口 */}
      <button
        onClick={() => navigate('progress')}
        className="flex w-full items-center gap-3 rounded-2xl border border-charcoal-900/10 bg-white p-4 text-left transition hover:border-chili-500 hover:shadow-card"
      >
        <span className="rounded-xl bg-rice-100 p-3 text-chili-500 shadow-sm"><TrendingUp size={18} /></span>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-charcoal-900">{t('jianpu.home.progress_entry_title')}</p>
          <p className="text-sm text-charcoal-500">{t('jianpu.home.progress_entry_desc')}</p>
        </div>
      </button>
    </div>
  )
}
