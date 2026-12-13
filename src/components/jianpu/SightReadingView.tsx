import { useTranslation } from 'react-i18next'
import { PracticeShell } from './PracticeShell'
import { JianpuNote } from './JianpuNote'
import { genSightReading, NOTE_NAMES, DURATIONS } from '@/data/jianpu'
import type { JianpuQuestion, PracticeRecord } from '@/types'

interface SightReadingViewProps {
  onBack: () => void
  onRecord: (record: PracticeRecord) => void
}

export function SightReadingView({ onBack, onRecord }: SightReadingViewProps) {
  const { t } = useTranslation()

  const formatOption = (option: string): string => {
    // option 可能是音名 (do/re/mi...) 或时值 key (quarter/eighth/...)
    if (NOTE_NAMES && Object.values(NOTE_NAMES).includes(option)) {
      return option
    }
    if (DURATIONS[option]) {
      return t(DURATIONS[option].labelKey)
    }
    return option
  }

  const formatExplanation = (q: JianpuQuestion): string => {
    if (q.kind === 'name' && q.note) {
      const num = q.note.num
      return t('jianpu.sight.explain_name', { num, answer: q.answer })
    }
    if (q.kind === 'duration' && q.note) {
      const ul = q.note.underline
      const descKey = ul === 0 ? 'jianpu.sight.no_underline' : ul === 1 ? 'jianpu.sight.one_underline' : 'jianpu.sight.two_underline'
      const durLabel = DURATIONS[q.answer]?.labelKey ? t(DURATIONS[q.answer].labelKey) : q.answer
      const beats = DURATIONS[q.answer]?.beats ?? 1
      return t('jianpu.sight.explain_duration', { desc: t(descKey), label: durLabel, beats })
    }
    return ''
  }

  const formatPrompt = (q: JianpuQuestion): string => {
    return t(q.prompt)
  }

  return (
    <PracticeShell
      module="sight-reading"
      onBack={onBack}
      generateQuestions={genSightReading}
      onRecord={onRecord}
      renderQuestion={(q) => {
        if (q.note) {
          return <JianpuNote note={q.note} />
        }
        return null
      }}
      isPlaying={false}
      onPlay={() => {}}
      formatOption={formatOption}
      formatExplanation={formatExplanation}
      formatPrompt={formatPrompt}
    />
  )
}
