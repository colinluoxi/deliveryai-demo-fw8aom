import { useReducer, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Check, ChevronRight, RotateCcw, Volume2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { genEarTraining } from '@/data/jianpu'
import type { JianpuLevel, JianpuQuestion, PracticeRecord } from '@/types'

interface EarTrainingViewProps {
  onBack: () => void
  onRecord: (record: PracticeRecord) => void
  isAudioAvailable: boolean
  isPlaying: boolean
  playNote: (audioKey: string, duration?: number) => void
  stopPlayback: () => void
}

interface State {
  level: JianpuLevel | null
  questions: JianpuQuestion[]
  current: number
  phase: 'select_difficulty' | 'practicing' | 'showing_feedback' | 'showing_result'
  selected: string | null
  correctCount: number
  startedAt: number
  earPlaysLeft: number
}

type Action =
  | { type: 'SELECT_LEVEL'; level: JianpuLevel; questions: JianpuQuestion[] }
  | { type: 'SELECT_ANSWER'; answer: string }
  | { type: 'NEXT_QUESTION' }
  | { type: 'RESTART'; questions: JianpuQuestion[] }
  | { type: 'BACK_TO_SELECT' }
  | { type: 'DECREMENT_PLAYS' }

function init(): State {
  return {
    level: null, questions: [], current: 0, phase: 'select_difficulty',
    selected: null, correctCount: 0, startedAt: 0, earPlaysLeft: 3,
  }
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SELECT_LEVEL':
      return { ...init(), level: action.level, questions: action.questions, phase: 'practicing', startedAt: Date.now() }
    case 'SELECT_ANSWER': {
      if (state.phase !== 'practicing' || state.selected !== null) return state
      const q = state.questions[state.current]
      const isCorrect = action.answer === q.answer
      return { ...state, selected: action.answer, phase: 'showing_feedback', correctCount: isCorrect ? state.correctCount + 1 : state.correctCount }
    }
    case 'NEXT_QUESTION': {
      if (state.phase !== 'showing_feedback') return state
      if (state.current + 1 >= state.questions.length) return { ...state, phase: 'showing_result' }
      return { ...state, current: state.current + 1, phase: 'practicing', selected: null, earPlaysLeft: 3 }
    }
    case 'RESTART':
      return { ...init(), level: state.level, questions: action.questions, phase: 'practicing', startedAt: Date.now() }
    case 'BACK_TO_SELECT':
      return init()
    case 'DECREMENT_PLAYS':
      return { ...state, earPlaysLeft: Math.max(0, state.earPlaysLeft - 1) }
    default:
      return state
  }
}

export function EarTrainingView({ onBack, onRecord, isAudioAvailable, isPlaying, playNote, stopPlayback }: EarTrainingViewProps) {
  const { t } = useTranslation()
  const [state, dispatch] = useReducer(reducer, undefined, init)

  const levels = useMemo(() => [
    { value: 'beginner' as const, label: t('jianpu.common.level_beginner') },
    { value: 'primary' as const, label: t('jianpu.common.level_primary') },
    { value: 'advanced' as const, label: t('jianpu.common.level_advanced') },
  ], [t])

  const recordRef = useMemo(() => ({ recorded: false }), [])
  if (state.phase === 'showing_result' && state.level && !recordRef.recorded) {
    recordRef.recorded = true
    const durationSec = Math.round((Date.now() - state.startedAt) / 1000)
    const record: PracticeRecord = {
      module: 'ear-training', level: state.level,
      correct: state.correctCount, total: state.questions.length,
      accuracy: Math.round((state.correctCount / state.questions.length) * 100),
      durationSec, finishedAt: new Date().toISOString(),
    }
    setTimeout(() => onRecord(record), 0)
  }

  // 音频不可用 — 显示提示
  if (!isAudioAvailable) {
    return (
      <div className="mx-auto max-w-3xl animate-rise px-4 py-6">
        <div className="rounded-3xl border border-charcoal-900/5 bg-white p-8 text-center shadow-card">
          <Volume2 size={48} className="mx-auto mb-4 text-charcoal-500" />
          <h2 className="text-xl font-bold text-charcoal-900">{t('jianpu.degrade.audio_unavailable_title')}</h2>
          <p className="mt-2 text-sm text-charcoal-500">{t('jianpu.degrade.audio_unavailable')}</p>
          <Button variant="outline" onClick={onBack} className="mt-6">{t('jianpu.common.back_home')}</Button>
        </div>
      </div>
    )
  }

  // 难度选择
  if (state.phase === 'select_difficulty') {
    return (
      <div className="mx-auto max-w-3xl animate-rise px-4 py-6">
        <h2 className="mb-2 text-2xl font-extrabold text-charcoal-900">{t('jianpu.common.select_level')}</h2>
        <p className="mb-6 text-sm text-charcoal-500">{t('jianpu.common.select_level_desc')}</p>
        <div className="grid gap-3">
          {levels.map(lv => (
            <button
              key={lv.value}
              onClick={() => dispatch({ type: 'SELECT_LEVEL', level: lv.value, questions: genEarTraining(lv.value) })}
              className="flex items-center justify-between rounded-2xl border border-charcoal-900/10 bg-white p-5 text-left transition hover:border-chili-500 hover:shadow-card"
            >
              <div>
                <p className="font-bold text-charcoal-900">{lv.label}</p>
                <p className="mt-1 text-xs text-charcoal-500">{t(`jianpu.common.level_${lv.value}_desc`)}</p>
              </div>
              <ChevronRight size={20} className="text-charcoal-500" />
            </button>
          ))}
        </div>
      </div>
    )
  }

  // 成绩面板
  if (state.phase === 'showing_result') {
    const accuracy = Math.round((state.correctCount / state.questions.length) * 100)
    const durationSec = Math.round((Date.now() - state.startedAt) / 1000)
    const minutes = Math.floor(durationSec / 60)
    const seconds = durationSec % 60
    return (
      <div className="mx-auto max-w-3xl animate-rise px-4 py-6">
        <div className="rounded-3xl border border-charcoal-900/5 bg-white p-8 text-center shadow-card">
          <div className={`mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full text-3xl font-extrabold ${accuracy >= 80 ? 'bg-green-50 text-green-600' : accuracy >= 60 ? 'bg-amber-100 text-amber-500' : 'bg-chili-50 text-chili-500'}`}>
            {accuracy}%
          </div>
          <h2 className="text-xl font-bold text-charcoal-900">{t('jianpu.common.result_complete')}</h2>
          <div className="mt-6 grid grid-cols-3 gap-4">
            <div><div className="text-2xl font-extrabold text-charcoal-900">{state.correctCount}/{state.questions.length}</div><div className="mt-1 text-xs text-charcoal-500">{t('jianpu.common.result_correct')}</div></div>
            <div><div className="text-2xl font-extrabold text-charcoal-900">{accuracy}%</div><div className="mt-1 text-xs text-charcoal-500">{t('jianpu.common.result_accuracy')}</div></div>
            <div><div className="text-2xl font-extrabold text-charcoal-900">{minutes}:{seconds.toString().padStart(2, '0')}</div><div className="mt-1 text-xs text-charcoal-500">{t('jianpu.common.result_time')}</div></div>
          </div>
          <div className="mt-8 flex gap-3">
            <Button onClick={() => state.level && dispatch({ type: 'RESTART', questions: genEarTraining(state.level) })} className="flex-1"><RotateCcw size={17} />{t('jianpu.common.retry')}</Button>
            <Button variant="outline" onClick={onBack} className="flex-1">{t('jianpu.common.back_home')}</Button>
          </div>
        </div>
      </div>
    )
  }

  // 练习中
  const q = state.questions[state.current]
  const isAnswered = state.selected !== null
  const isCorrect = isAnswered && state.selected === q.answer

  const handlePlay = () => {
    if (state.earPlaysLeft <= 0 || isPlaying) return
    if (q.audioKey) {
      playNote(q.audioKey)
      dispatch({ type: 'DECREMENT_PLAYS' })
    }
  }

  const formatOption = (option: string): string => {
    return option // 音名 do/re/mi 直接展示
  }

  const formatExplanation = (q: JianpuQuestion): string => {
    const num = q.audioKey?.replace(/[+-]/, '') || ''
    return t('jianpu.ear.explain', { answer: q.answer, num })
  }

  return (
    <div className="mx-auto max-w-3xl animate-rise px-4 py-6">
      {/* 进度指示 */}
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-semibold text-charcoal-700">{state.current + 1} / {state.questions.length}</span>
        <span className="text-sm text-charcoal-500">{t('jianpu.common.correct_count')}: {state.correctCount}</span>
      </div>
      <div className="mb-6 h-2 overflow-hidden rounded-full bg-rice-200">
        <div className="h-full rounded-full bg-chili-500 transition-all" style={{ width: `${((state.current) / state.questions.length) * 100}%` }} />
      </div>

      {/* 题目卡片 */}
      <div className="rounded-3xl border border-charcoal-900/5 bg-white p-6 shadow-card">
        <p className="mb-4 text-sm font-semibold text-charcoal-500">{t('jianpu.ear.prompt')}</p>
        <div className="mb-6 flex min-h-[8rem] flex-col items-center justify-center rounded-2xl bg-rice-50 p-6">
          {/* 播放按钮 */}
          <button
            onClick={handlePlay}
            disabled={isPlaying || state.earPlaysLeft <= 0}
            className={`flex h-20 w-20 items-center justify-center rounded-full shadow-card transition ${
              isPlaying || state.earPlaysLeft <= 0
                ? 'bg-rice-200 text-charcoal-500'
                : 'bg-chili-500 text-white hover:bg-chili-600 active:scale-95'
            }`}
          >
            <Volume2 size={32} />
          </button>
          <p className="mt-4 text-sm text-charcoal-500">
            {isPlaying
              ? t('jianpu.ear.playing')
              : state.earPlaysLeft > 0
                ? t('jianpu.ear.plays_left', { count: state.earPlaysLeft })
                : t('jianpu.ear.no_plays_left')}
          </p>
        </div>

        {/* 选项 */}
        <div className="grid gap-3">
          {q.options.map((option) => {
            const isSelected = state.selected === option
            const isCorrectOption = option === q.answer
            let className = 'flex items-center justify-between rounded-2xl border p-4 text-left transition '
            if (!isAnswered) {
              className += 'border-charcoal-900/10 bg-white hover:border-chili-500 hover:bg-chili-50 cursor-pointer'
            } else if (isCorrectOption) {
              className += 'border-green-500 bg-green-50'
            } else if (isSelected) {
              className += 'border-chili-500 bg-chili-50'
            } else {
              className += 'border-charcoal-900/5 bg-rice-50 opacity-50'
            }
            return (
              <button
                key={option}
                onClick={() => !isAnswered && !isPlaying && dispatch({ type: 'SELECT_ANSWER', answer: option })}
                disabled={isAnswered || isPlaying}
                className={className}
              >
                <span className="font-semibold text-charcoal-900">{formatOption(option)}</span>
                {isAnswered && isCorrectOption && <Check size={18} className="text-green-600" />}
                {isAnswered && isSelected && !isCorrectOption && <X size={18} className="text-chili-500" />}
              </button>
            )
          })}
        </div>

        {/* 反馈 */}
        {state.phase === 'showing_feedback' && (
          <div className={`mt-5 rounded-2xl p-4 ${isCorrect ? 'bg-green-50' : 'bg-chili-50'}`}>
            <div className="flex items-center gap-2">
              {isCorrect
                ? <><Check size={18} className="text-green-600" /><span className="font-bold text-green-700">{t('jianpu.common.correct')}</span></>
                : <><X size={18} className="text-chili-500" /><span className="font-bold text-chili-600">{t('jianpu.common.wrong')}</span></>
              }
            </div>
            {!isCorrect && <p className="mt-2 text-sm text-charcoal-700">{t('jianpu.common.correct_answer')}: {formatOption(q.answer)}</p>}
            <p className="mt-1 text-sm text-charcoal-500">{formatExplanation(q)}</p>
            {/* 重播正确答案 */}
            {q.audioKey && (
              <button
                onClick={() => playNote(q.audioKey!)}
                className="mt-3 flex items-center gap-2 text-sm font-semibold text-chili-500 transition hover:text-chili-600"
              >
                <Volume2 size={16} /> {t('jianpu.ear.replay_correct')}
              </button>
            )}
            <Button onClick={() => dispatch({ type: 'NEXT_QUESTION' })} className="mt-4 w-full">
              {state.current + 1 >= state.questions.length ? t('jianpu.common.view_result') : t('jianpu.common.next_question')}
              <ChevronRight size={17} />
            </Button>
          </div>
        )}
      </div>

      <button onClick={() => { stopPlayback(); dispatch({ type: 'BACK_TO_SELECT' }) }} className="mt-4 flex w-full items-center justify-center gap-2 py-3 text-sm text-charcoal-500 transition hover:text-chili-500">
        <ArrowLeft size={15} /> {t('jianpu.common.back_to_level')}
      </button>
    </div>
  )
}
