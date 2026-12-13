import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, ArrowLeft, Clock, HardDrive, Wifi, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'

type CapacityUnit = 'GiB' | 'TiB'

interface EstimationResult {
  totalSeconds: number
  hours: number
  minutes: number
  seconds: number
}

/** 1 TiB = 1024 GiB, 1 GiB = 1024 MiB */
const GIB_TO_MIB = 1024
const TIB_TO_MIB = 1024 * 1024

function parseNumber(value: string): number | null {
  const trimmed = value.trim()
  if (trimmed === '') return null
  const num = Number(trimmed)
  if (!Number.isFinite(num)) return null
  return num
}

function formatDuration(totalSeconds: number): EstimationResult {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = Math.floor(totalSeconds % 60)
  return { totalSeconds, hours, minutes, seconds }
}

interface FieldErrors {
  capacity?: string
  speed?: string
  efficiency?: string
}

export function MigrationEstimatorView({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation()
  const [capacity, setCapacity] = useState('')
  const [unit, setUnit] = useState<CapacityUnit>('TiB')
  const [speed, setSpeed] = useState('')
  const [efficiency, setEfficiency] = useState('80')

  const errors: FieldErrors = useMemo(() => {
    const e: FieldErrors = {}

    const capNum = parseNumber(capacity)
    if (capNum === null) {
      e.capacity = t('migrator.err_capacity_invalid')
    } else if (capNum < 0) {
      e.capacity = t('migrator.err_capacity_negative')
    }

    const speedNum = parseNumber(speed)
    if (speedNum === null) {
      e.speed = t('migrator.err_speed_invalid')
    } else if (speedNum <= 0) {
      e.speed = t('migrator.err_speed_positive')
    }

    const effNum = parseNumber(efficiency)
    if (effNum === null) {
      e.efficiency = t('migrator.err_efficiency_invalid')
    } else if (effNum <= 0 || effNum > 100) {
      e.efficiency = t('migrator.err_efficiency_range')
    }

    return e
  }, [capacity, speed, efficiency, t])

  const result = useMemo<EstimationResult | null>(() => {
    if (Object.keys(errors).length > 0) return null

    const capNum = parseNumber(capacity)!
    const speedNum = parseNumber(speed)!
    const effNum = parseNumber(efficiency)!

    // 零容量短路返回零耗时
    if (capNum === 0) {
      return { totalSeconds: 0, hours: 0, minutes: 0, seconds: 0 }
    }

    const capacityMiB = capNum * (unit === 'TiB' ? TIB_TO_MIB : GIB_TO_MIB)
    const effectiveThroughput = speedNum * (effNum / 100)
    const totalSeconds = capacityMiB / effectiveThroughput

    return formatDuration(totalSeconds)
  }, [capacity, speed, efficiency, unit, errors])

  const hasErrors = Object.keys(errors).length > 0

  return (
    <main className="min-h-screen bg-rice-100 paper-noise">
      {/* 顶栏 */}
      <header className="sticky top-0 z-30 border-b border-charcoal-900/5 bg-rice-50/95 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-3 px-4 lg:px-6">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft size={18} /> {t('migrator.back')}
          </Button>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-chili-500 text-white shadow-md">
            <HardDrive size={18} />
          </span>
          <div>
            <strong className="block text-sm leading-4 text-charcoal-900">{t('migrator.title')}</strong>
            <small className="text-xs text-charcoal-500">{t('migrator.subtitle')}</small>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-6 lg:px-6 lg:py-8">
        {/* 免责声明 */}
        <div className="mb-6 rounded-2xl border border-amber-400/30 bg-amber-100/70 p-4 text-sm text-charcoal-700">
          <p className="flex items-start gap-2 font-bold">
            <AlertCircle size={16} className="mt-0.5 shrink-0 text-amber-500" />
            {t('migrator.disclaimer_title')}
          </p>
          <p className="mt-1.5 leading-6 text-charcoal-500">{t('migrator.disclaimer_body')}</p>
          <p className="mt-1 leading-6 text-charcoal-500">{t('migrator.disclaimer_local')}</p>
        </div>

        {/* 输入区域 */}
        <div className="rounded-3xl border border-charcoal-900/5 bg-white p-5 shadow-card sm:p-6">
          {/* 容量输入 */}
          <div className="mb-5">
            <label className="mb-2 flex items-center gap-2 text-sm font-bold text-charcoal-900">
              <HardDrive size={16} className="text-chili-500" />
              {t('migrator.label_capacity')}
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                placeholder={t('migrator.placeholder_capacity')}
                className="h-11 flex-1 rounded-xl border border-charcoal-900/10 bg-rice-50 px-4 text-sm font-medium text-charcoal-900 outline-none transition focus:border-chili-500 focus:bg-white"
                aria-label={t('migrator.label_capacity')}
              />
              <div className="flex rounded-xl border border-charcoal-900/10 bg-rice-50 p-1">
                {(['GiB', 'TiB'] as CapacityUnit[]).map((u) => (
                  <button
                    key={u}
                    onClick={() => setUnit(u)}
                    className={`rounded-lg px-4 py-2 text-sm font-bold transition ${
                      unit === u ? 'bg-chili-500 text-white shadow-sm' : 'text-charcoal-500 hover:text-charcoal-900'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
            {errors.capacity && (
              <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-chili-600">
                <AlertCircle size={13} /> {errors.capacity}
              </p>
            )}
          </div>

          {/* 链路速度输入 */}
          <div className="mb-5">
            <label className="mb-2 flex items-center gap-2 text-sm font-bold text-charcoal-900">
              <Wifi size={16} className="text-chili-500" />
              {t('migrator.label_speed')}
            </label>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={speed}
              onChange={(e) => setSpeed(e.target.value)}
              placeholder={t('migrator.placeholder_speed')}
              className="h-11 w-full rounded-xl border border-charcoal-900/10 bg-rice-50 px-4 text-sm font-medium text-charcoal-900 outline-none transition focus:border-chili-500 focus:bg-white"
              aria-label={t('migrator.label_speed')}
            />
            {errors.speed && (
              <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-chili-600">
                <AlertCircle size={13} /> {errors.speed}
              </p>
            )}
          </div>

          {/* 利用率输入 */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-bold text-charcoal-900">
              <Zap size={16} className="text-chili-500" />
              {t('migrator.label_efficiency')}
            </label>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              max="100"
              step="any"
              value={efficiency}
              onChange={(e) => setEfficiency(e.target.value)}
              placeholder="80"
              className="h-11 w-full rounded-xl border border-charcoal-900/10 bg-rice-50 px-4 text-sm font-medium text-charcoal-900 outline-none transition focus:border-chili-500 focus:bg-white"
              aria-label={t('migrator.label_efficiency')}
            />
            {errors.efficiency && (
              <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-chili-600">
                <AlertCircle size={13} /> {errors.efficiency}
              </p>
            )}
          </div>
        </div>

        {/* 结果区域 */}
        <div className="mt-6">
          {hasErrors ? (
            <div className="rounded-3xl border border-chili-100 bg-chili-50 p-6 text-center">
              <AlertCircle size={32} className="mx-auto mb-2 text-chili-500" />
              <p className="text-sm font-medium text-chili-600">{t('migrator.fix_errors')}</p>
            </div>
          ) : result ? (
            <div className="animate-rise rounded-3xl border border-charcoal-900/5 bg-white p-6 shadow-card">
              <div className="mb-4 flex items-center gap-2 text-sm font-bold text-charcoal-500">
                <Clock size={16} className="text-chili-500" />
                {t('migrator.result_title')}
              </div>

              {/* 总秒数 */}
              <div className="mb-5 rounded-2xl bg-rice-100 p-5 text-center">
                <p className="text-xs font-bold uppercase tracking-widest text-charcoal-500">{t('migrator.total_seconds')}</p>
                <p className="mt-2 text-4xl font-extrabold text-charcoal-900 sm:text-5xl">
                  {result.totalSeconds.toFixed(2)}
                </p>
                <p className="mt-1 text-sm text-charcoal-500">{t('migrator.seconds_unit')}</p>
              </div>

              {/* 时分秒拆分 */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-rice-100 p-4 text-center">
                  <p className="text-3xl font-extrabold text-charcoal-900">{result.hours}</p>
                  <p className="mt-1 text-xs font-bold text-charcoal-500">{t('migrator.hours_unit')}</p>
                </div>
                <div className="rounded-2xl bg-rice-100 p-4 text-center">
                  <p className="text-3xl font-extrabold text-charcoal-900">{result.minutes}</p>
                  <p className="mt-1 text-xs font-bold text-charcoal-500">{t('migrator.minutes_unit')}</p>
                </div>
                <div className="rounded-2xl bg-rice-100 p-4 text-center">
                  <p className="text-3xl font-extrabold text-charcoal-900">{result.seconds}</p>
                  <p className="mt-1 text-xs font-bold text-charcoal-500">{t('migrator.seconds_short')}</p>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </main>
  )
}
