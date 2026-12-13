import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { BASICS_DATA } from '@/data/jianpu'
import { JianpuNotes } from './JianpuNote'
import type { JianpuLevel } from '@/types'

const LEVEL_FILTERS: { value: 'all' | JianpuLevel; key: string }[] = [
  { value: 'all', key: 'jianpu.common.filter_all' },
  { value: 'beginner', key: 'jianpu.common.level_beginner' },
  { value: 'primary', key: 'jianpu.common.level_primary' },
  { value: 'advanced', key: 'jianpu.common.level_advanced' },
]

export function BasicsView() {
  const { t } = useTranslation()
  const [filter, setFilter] = useState<'all' | JianpuLevel>('all')
  const [index, setIndex] = useState(0)

  const filtered = useMemo(() => {
    if (filter === 'all') return BASICS_DATA
    return BASICS_DATA.filter(b => b.level === filter)
  }, [filter])

  // 确保索引在范围内
  const safeIndex = Math.min(index, filtered.length - 1)
  const item = filtered[safeIndex] || filtered[0]

  const handleFilterChange = (newFilter: 'all' | JianpuLevel) => {
    setFilter(newFilter)
    setIndex(0)
  }

  const handlePrev = () => {
    setIndex(prev => Math.max(0, prev - 1))
  }

  const handleNext = () => {
    setIndex(prev => Math.min(filtered.length - 1, prev + 1))
  }

  if (!item) return null

  const levelLabel = item.level === 'beginner' ? t('jianpu.common.level_beginner')
    : item.level === 'primary' ? t('jianpu.common.level_primary')
    : t('jianpu.common.level_advanced')

  return (
    <div className="mx-auto max-w-3xl animate-rise px-4 py-6">
      {/* 难度筛选 */}
      <div className="mb-4 flex gap-2">
        {LEVEL_FILTERS.map(lf => (
          <button
            key={lf.value}
            onClick={() => handleFilterChange(lf.value)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              filter === lf.value
                ? 'bg-charcoal-900 text-white'
                : 'bg-white text-charcoal-500 hover:bg-rice-200'
            }`}
          >
            {t(lf.key)}
          </button>
        ))}
      </div>

      {/* 知识卡片 */}
      <div className="rounded-3xl border border-charcoal-900/5 bg-white p-6 shadow-card">
        {/* 序号与难度标签 */}
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm text-charcoal-500">{safeIndex + 1} / {filtered.length}</span>
          <span className="rounded-full bg-rice-100 px-3 py-1 text-xs font-semibold text-charcoal-700">{levelLabel}</span>
        </div>

        {/* 标题 */}
        <div className="mb-4 flex items-center gap-3">
          <span className="text-3xl">{item.icon}</span>
          <h2 className="text-xl font-bold text-charcoal-900">{t(item.titleKey)}</h2>
        </div>

        {/* 说明 */}
        <p className="mb-6 leading-relaxed text-charcoal-700">{t(item.descKey)}</p>

        {/* 示例 */}
        <div className="rounded-2xl bg-rice-50 p-5">
          <p className="mb-3 text-xs font-semibold text-charcoal-500">{t('jianpu.basics.example_label')}</p>
          <div className="flex flex-wrap items-end justify-center gap-2">
            <JianpuNotes notes={item.example} />
          </div>
          <p className="mt-3 text-center text-sm text-charcoal-500">{t(item.exampleLabelKey)}</p>
        </div>
      </div>

      {/* 翻页 */}
      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={handlePrev}
          disabled={safeIndex === 0}
          className="flex items-center gap-1 rounded-xl px-4 py-2 text-sm font-semibold text-charcoal-700 transition hover:bg-rice-200 disabled:opacity-30"
        >
          <ChevronLeft size={18} /> {t('jianpu.common.prev')}
        </button>
        <div className="flex gap-1">
          {filtered.map((_, i) => (
            <span
              key={i}
              className={`h-2 w-2 rounded-full transition ${i === safeIndex ? 'bg-chili-500' : 'bg-rice-200'}`}
            />
          ))}
        </div>
        <button
          onClick={handleNext}
          disabled={safeIndex >= filtered.length - 1}
          className="flex items-center gap-1 rounded-xl px-4 py-2 text-sm font-semibold text-charcoal-700 transition hover:bg-rice-200 disabled:opacity-30"
        >
          {t('jianpu.common.next')} <ChevronRight size={18} />
        </button>
      </div>
    </div>
  )
}
