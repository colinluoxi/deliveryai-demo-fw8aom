import { useReducer, useMemo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Check, ChevronRight, RotateCcw, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { JianpuLevel, JianpuModule, JianpuQuestion, PracticeRecord } from '@/types'

// ===== 状态机 =====
interface PracticeState {
  level: JianpuLevel | null
  questions: JianpuQuestion[]
  current: number
  phase: 'select_difficulty' | 'practicing' | 'showing_feedback' | 'showing_result'
  selected: string | null
  correctCount: number
  startedAt: number
  earPlaysLeft: number
}

type PracticeAction =
  | { type: 'SELECT_LEVEL'; level: JianpuLevel; questions: JianpuQuestion[] }
  | { type: 'SELECT_ANSWER'; answer: string }
  | { type: 'NEXT_QUESTION' }
  | { type: 'RESTART'; questions: JianpuQuestion[] }
  | { type: 'BACK_TO_SELECT' }

function initialState(): PracticeState {
  return {
    level: null,
    questions: [],
    current: 0,
    phase: 'select_difficulty',
    selected: null,
    correctCount: 0,
    startedAt: 0,
    earPlaysLeft: 3,
  }
}

function reducer(state: PracticeState, action: PracticeAction): PracticeState {
  switch (action.type) {
    case 'SELECT_LEVEL':
      return {
        ...initialState(),
        level: action.level,
        questions: action.questions,
        phase: 'practicing',
        startedAt: Date.now(),
      }
    case 'SELECT_ANSWER': {
      if (state.phase !== 'practicing' || state.selected !== null) return state
      const q = state.questions[state.current]
      const isCorrect = action.answer === q.answer
      return {
        ...state,
        selected: action.answer,
        phase: 'showing_feedback',
        correctCount: isCorrect ? state.correctCount + 1 : state.correctCount,
      }
    }
    case 'NEXT_QUESTION': {
      if (state.phase !== 'showing_feedback') return state
      if (state.current + 1 >= state.questions.length) {
        return { ...state, phase: 'showing_result' }
      }
      return {
        ...state,
        current: state.current + 1,
        phase: 'practicing',
        selected: null,
        earPlaysLeft: 3,
      }
    }
    case 'RESTART':
      return {
        ...initialState(),
        level: state.level,
        questions: action.questions,
        phase: 'practicing',
        startedAt: Date.now(),
      }
    case 'BACK_TO_SELECT':
      return initialState()
    default:
      return state
  }
}

// ===== Props =====
interface PracticeShellProps {
  module: JianpuModule
  onBack: () => void
  generateQuestions: (level: JianpuLevel) => JianpuQuestion[]
  onRecord: (record: PracticeRecord) => void
  /** 渲染题目内容（谱面/音频按钮等），由各练习视图注入 */
  renderQuestion: (q: JianpuQuestion, isPlaying: boolean, onPlay: () => void, earPlaysLeft?: number) => ReactNode
  /** 音频相关 */
  isPlaying: boolean
  onPlay: (q: JianpuQuestion) => void
  /** 是否限制播放次数（听音练习限 3 次，节奏不限） */
  limitPlays?: boolean
  /** 答案选项的展示文本转换（如 i18n key → 显示文本） */
  formatOption: (option: string) => string
  /** 题目解析的展示文本转换 */
  formatExplanation: (q: JianpuQuestion) => string
  /** 题干展示文本转换 */
  formatPrompt: (q: JianpuQuestion) => string
}

export function PracticeShell({
  module,
  onBack,
  generateQuestions,
  onRecord,
  renderQuestion,
  isPlaying,
  onPlay,
  limitPlays = false,
  formatOption,
  formatExplanation,
  formatPrompt,
}: PracticeShellProps) {
  const { t } = useTranslation()
  const [state, dispatch] = useReducer(reducer, undefined, initialState)

  const levels: { value: JianpuLevel; label: string }[] = useMemo(() => [
    { value: 'beginner', label: t('jianpu.common.level_beginner') },
    { value: 'primary', label: t('jianpu.common.level_primary') },
    { value: 'advanced', label: t('jianpu.common.level_advanced') },
  ], [t])

  const handleSelectLevel = (level: JianpuLevel) => {
    const questions = generateQuestions(level)
    dispatch({ type: 'SELECT_LEVEL', level, questions })
  }

  const handleAnswer = (answer: string) => {
    dispatch({ type: 'SELECT_ANSWER', answer })
  }

  const handleNext = () => {
    dispatch({ type: 'NEXT_QUESTION' })
  }

  const handleRestart = () => {
    if (state.level) {
      const questions = generateQuestions(state.level)
      dispatch({ type: 'RESTART', questions })
    }
  }

  const handleBackToSelect = () => {
    dispatch({ type: 'BACK_TO_SELECT' })
  }

  // 成绩记录 — 仅在进入 showing_result 时调用一次
  const recordRef = useMemo(() => ({ recorded: false }), [])
  if (state.phase === 'showing_result' && state.level && !recordRef.recorded) {
    recordRef.recorded = true
    const durationSec = Math.round((Date.now() - state.startedAt) / 1000)
    const record: PracticeRecord = {
      module,
      level: state.level,
      correct: state.correctCount,
      total: state.questions.length,
      accuracy: Math.round((state.correctCount / state.questions.length) * 100),
      durationSec,
      finishedAt: new Date().toISOString(),
    }
    // 延迟调用以避免渲染期间副作用
    setTimeout(() => onRecord(record), 0)
  }

  // ===== 难度选择 =====
  if (state.phase === 'select_difficulty') {
    return (
      <div className="min-h-screen bg-rice-100">
        <TopBar title={t(`jianpu.${module === 'sight-reading' ? 'sight' : module === 'ear-training' ? 'ear' : 'rhythm'}.title`)} onBack={onBack} />
        <div className="mx-auto max-w-3xl animate-rise px-4 py-6">
          <h2 className="mb-2 text-2xl font-extrabold text-charcoal-900">{t('jianpu.common.select_level')}</h2>
          <p className="mb-6 text-sm text-charcoal-500">{t('jianpu.common.select_level_desc')}</p>
          <div className="grid gap-3">
            {levels.map(lv => (
              <button
                key={lv.value}
                onClick={() => handleSelectLevel(lv.value)}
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
      </div>
    )
  }

  // ===== 成绩面板 =====
  if (state.phase === 'showing_result') {
    const accuracy = Math.round((state.correctCount / state.questions.length) * 100)
    const durationSec = Math.round((Date.now() - state.startedAt) / 1000)
    const minutes = Math.floor(durationSec / 60)
    const seconds = durationSec % 60
    return (
      <div className="min-h-screen bg-rice-100">
        <TopBar title={t('jianpu.common.result_title')} onBack={onBack} />
        <div className="mx-auto max-w-3xl animate-rise px-4 py-6">
          <div className="rounded-3xl border border-charcoal-900/5 bg-white p-8 shadow-card text-center">
            <div className={`mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full text-3xl font-extrabold ${accuracy >= 80 ? 'bg-green-50 text-green-600' : accuracy >= 60 ? 'bg-amber-100 text-amber-500' : 'bg-chili-50 text-chili-500'}`}>
              {accuracy}%
            </div>
            <h2 className="text-xl font-bold text-charcoal-900">{t('jianpu.common.result_complete')}</h2>
            <div className="mt-6 grid grid-cols-3 gap-4">
              <div>
                <div className="text-2xl font-extrabold text-charcoal-900">{state.correctCount}/{state.questions.length}</div>
                <div className="mt-1 text-xs text-charcoal-500">{t('jianpu.common.result_correct')}</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-charcoal-900">{accuracy}%</div>
                <div className="mt-1 text-xs text-charcoal-500">{t('jianpu.common.result_accuracy')}</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-charcoal-900">{minutes}:{seconds.toString().padStart(2, '0')}</div>
                <div className="mt-1 text-xs text-charcoal-500">{t('jianpu.common.result_time')}</div>
              </div>
            </div>
            <div className="mt-8 flex gap-3">
              <Button onClick={handleRestart} className="flex-1"><RotateCcw size={17} />{t('jianpu.common.retry')}</Button>
              <Button variant="outline" onClick={onBack} className="flex-1">{t('jianpu.common.back_home')}</Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ===== 练习中 / 反馈 =====
  const q = state.questions[state.current]
  const isAnswered = state.selected !== null
  const isCorrect = isAnswered && state.selected === q.answer
  const earPlaysLeft = limitPlays ? state.earPlaysLeft : undefined

  return (
    <div className="min-h-screen bg-rice-100">
      <TopBar title={t(`jianpu.${module === 'sight-reading' ? 'sight' : module === 'ear-training' ? 'ear' : 'rhythm'}.title`)} onBack={onBack} />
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
          <p className="mb-4 text-sm font-semibold text-charcoal-500">{formatPrompt(q)}</p>
          <div className="mb-6 flex min-h-[8rem] items-center justify-center rounded-2xl bg-rice-50 p-6">
            {renderQuestion(q, isPlaying, () => onPlay(q), earPlaysLeft)}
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
                  onClick={() => !isAnswered && handleAnswer(option)}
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
                {isCorrect ? (
                  <><Check size={18} className="text-green-600" /><span className="font-bold text-green-700">{t('jianpu.common.correct')}</span></>
                ) : (
                  <><X size={18} className="text-chili-500" /><span className="font-bold text-chili-600">{t('jianpu.common.wrong')}</span></>
                )}
              </div>
              {!isCorrect && (
                <p className="mt-2 text-sm text-charcoal-700">{t('jianpu.common.correct_answer')}: {formatOption(q.answer)}</p>
              )}
              <p className="mt-1 text-sm text-charcoal-500">{formatExplanation(q)}</p>
              <Button onClick={handleNext} className="mt-4 w-full">
                {state.current + 1 >= state.questions.length ? t('jianpu.common.view_result') : t('jianpu.common.next_question')}
                <ChevronRight size={17} />
              </Button>
            </div>
          )}
        </div>

        {/* 返回选择难度 */}
        <button onClick={handleBackToSelect} className="mt-4 flex w-full items-center justify-center gap-2 py-3 text-sm text-charcoal-500 transition hover:text-chili-500">
          <ArrowLeft size={15} /> {t('jianpu.common.back_to_level')}
        </button>
      </div>
    </div>
  )
}

// ===== 顶部栏 =====
function TopBar({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="sticky top-0 z-50 border-b border-charcoal-900/5 bg-rice-50/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
        <button onClick={onBack} className="flex h-10 w-10 items-center justify-center rounded-xl text-charcoal-700 transition hover:bg-rice-200" aria-label="back">
          <ArrowLeft size={20} />
        </button>
        <h1 className="flex-1 text-lg font-bold text-charcoal-900">{title}</h1>
      </div>
    </div>
  )
}
