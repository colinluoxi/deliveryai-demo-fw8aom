/**
 * 简谱学习模块 — 静态数据、常量表与出题生成器
 * 所有数据为纯前端内存态，无外部依赖。
 */
import type { JianpuLevel, JianpuNoteData, JianpuQuestion } from '@/types'

// ===== 音名映射 =====
export const NOTE_NAMES: Record<string, string> = {
  '1': 'do', '2': 're', '3': 'mi', '4': 'fa',
  '5': 'sol', '6': 'la', '7': 'si',
}

// ===== 音名 → i18n key 映射 =====
export const NOTE_NAME_KEYS: Record<string, string> = {
  '1': 'jianpu.note.do', '2': 'jianpu.note.re', '3': 'jianpu.note.mi',
  '4': 'jianpu.note.fa', '5': 'jianpu.note.sol', '6': 'jianpu.note.la',
  '7': 'jianpu.note.si',
}

// ===== 时值映射 =====
export const DURATIONS: Record<string, { labelKey: string; beats: number }> = {
  whole: { labelKey: 'jianpu.duration.whole', beats: 4 },
  half: { labelKey: 'jianpu.duration.half', beats: 2 },
  quarter: { labelKey: 'jianpu.duration.quarter', beats: 1 },
  eighth: { labelKey: 'jianpu.duration.eighth', beats: 0.5 },
  sixteenth: { labelKey: 'jianpu.duration.sixteenth', beats: 0.25 },
}

// ===== 音名 → 频率映射 (C4=261.63Hz) =====
export const NOTE_FREQ: Record<string, number> = {
  '1': 261.63, '2': 293.66, '3': 329.63, '4': 349.23,
  '5': 392.00, '6': 439.00, '7': 493.88,
  '1+': 523.25, '2+': 587.33, '3+': 659.25, '4+': 698.46,
  '5+': 783.99, '6+': 880.00, '7+': 987.77,
  '1-': 130.81, '2-': 146.83, '3-': 164.81, '4-': 174.61,
  '5-': 196.00, '6-': 220.00, '7-': 246.94,
}

// ===== 基础知识数据 =====
export interface BasicsItem {
  level: 'beginner' | 'primary' | 'advanced'
  icon: string
  titleKey: string
  descKey: string
  example: JianpuNoteData[]
  exampleLabelKey: string
}

export const BASICS_DATA: BasicsItem[] = [
  {
    level: 'beginner',
    icon: '🎵',
    titleKey: 'jianpu.basics.basic_notes_title',
    descKey: 'jianpu.basics.basic_notes_desc',
    example: [
      { num: '1', octave: 0, underline: 0, dot: false },
      { num: '2', octave: 0, underline: 0, dot: false },
      { num: '3', octave: 0, underline: 0, dot: false },
      { num: '4', octave: 0, underline: 0, dot: false },
      { num: '5', octave: 0, underline: 0, dot: false },
      { num: '6', octave: 0, underline: 0, dot: false },
      { num: '7', octave: 0, underline: 0, dot: false },
    ],
    exampleLabelKey: 'jianpu.basics.basic_notes_label',
  },
  {
    level: 'beginner',
    icon: '♩',
    titleKey: 'jianpu.basics.quarter_title',
    descKey: 'jianpu.basics.quarter_desc',
    example: [{ num: '5', octave: 0, underline: 0, dot: false }],
    exampleLabelKey: 'jianpu.basics.quarter_label',
  },
  {
    level: 'beginner',
    icon: '𝄽',
    titleKey: 'jianpu.basics.rest_title',
    descKey: 'jianpu.basics.rest_desc',
    example: [
      { num: '0', octave: 0, underline: 0, dot: false },
      { num: '5', octave: 0, underline: 0, dot: false },
    ],
    exampleLabelKey: 'jianpu.basics.rest_label',
  },
  {
    level: 'primary',
    icon: '●',
    titleKey: 'jianpu.basics.octave_title',
    descKey: 'jianpu.basics.octave_desc',
    example: [
      { num: '1', octave: 1, underline: 0, dot: false },
      { num: '1', octave: 0, underline: 0, dot: false },
      { num: '1', octave: -1, underline: 0, dot: false },
    ],
    exampleLabelKey: 'jianpu.basics.octave_label',
  },
  {
    level: 'primary',
    icon: '♪',
    titleKey: 'jianpu.basics.eighth_title',
    descKey: 'jianpu.basics.eighth_desc',
    example: [
      { num: '1', octave: 0, underline: 1, dot: false },
      { num: '2', octave: 0, underline: 1, dot: false },
      { num: '3', octave: 0, underline: 1, dot: false },
      { num: '4', octave: 0, underline: 1, dot: false },
    ],
    exampleLabelKey: 'jianpu.basics.eighth_label',
  },
  {
    level: 'advanced',
    icon: '♬',
    titleKey: 'jianpu.basics.sixteenth_title',
    descKey: 'jianpu.basics.sixteenth_desc',
    example: [
      { num: '5', octave: 0, underline: 2, dot: false },
      { num: '6', octave: 0, underline: 2, dot: false },
      { num: '5', octave: 0, underline: 2, dot: false },
      { num: '6', octave: 0, underline: 2, dot: false },
    ],
    exampleLabelKey: 'jianpu.basics.sixteenth_label',
  },
  {
    level: 'advanced',
    icon: '•',
    titleKey: 'jianpu.basics.dotted_title',
    descKey: 'jianpu.basics.dotted_desc',
    example: [{ num: '5', octave: 0, underline: 0, dot: true }],
    exampleLabelKey: 'jianpu.basics.dotted_label',
  },
  {
    level: 'advanced',
    icon: '⌒',
    titleKey: 'jianpu.basics.key_signature_title',
    descKey: 'jianpu.basics.key_signature_desc',
    example: [
      { num: '1', octave: 0, underline: 0, dot: false },
      { num: '2', octave: 0, underline: 0, dot: false },
      { num: '3', octave: 0, underline: 0, dot: false },
    ],
    exampleLabelKey: 'jianpu.basics.key_signature_label',
  },
]

// ===== 节奏型数据 =====
export interface RhythmPattern {
  nameKey: string
  beats: number[]
  display: JianpuNoteData[]
}

export const RHYTHM_PATTERNS: Record<JianpuLevel, RhythmPattern[]> = {
  beginner: [
    {
      nameKey: 'jianpu.rhythm.pattern.four_quarter',
      beats: [1, 1, 1, 1],
      display: [
        { num: '5', octave: 0, underline: 0, dot: false },
        { num: '5', octave: 0, underline: 0, dot: false },
        { num: '5', octave: 0, underline: 0, dot: false },
        { num: '5', octave: 0, underline: 0, dot: false },
      ],
    },
    {
      nameKey: 'jianpu.rhythm.pattern.half_quarter',
      beats: [2, 1, 1],
      display: [
        { num: '5', octave: 0, underline: 0, dot: false },
        { num: '5', octave: 0, underline: 0, dot: false },
        { num: '5', octave: 0, underline: 0, dot: false },
      ],
    },
    {
      nameKey: 'jianpu.rhythm.pattern.quarter_half',
      beats: [1, 2, 1],
      display: [
        { num: '5', octave: 0, underline: 0, dot: false },
        { num: '5', octave: 0, underline: 0, dot: false },
        { num: '5', octave: 0, underline: 0, dot: false },
      ],
    },
    {
      nameKey: 'jianpu.rhythm.pattern.whole',
      beats: [4],
      display: [{ num: '5', octave: 0, underline: 0, dot: false }],
    },
  ],
  primary: [
    {
      nameKey: 'jianpu.rhythm.pattern.two_eighth_quarter',
      beats: [0.5, 0.5, 1, 1],
      display: [
        { num: '5', octave: 0, underline: 1, dot: false },
        { num: '5', octave: 0, underline: 1, dot: false },
        { num: '5', octave: 0, underline: 0, dot: false },
        { num: '5', octave: 0, underline: 0, dot: false },
      ],
    },
    {
      nameKey: 'jianpu.rhythm.pattern.quarter_two_eighth',
      beats: [1, 0.5, 0.5, 1],
      display: [
        { num: '5', octave: 0, underline: 0, dot: false },
        { num: '5', octave: 0, underline: 1, dot: false },
        { num: '5', octave: 0, underline: 1, dot: false },
        { num: '5', octave: 0, underline: 0, dot: false },
      ],
    },
    {
      nameKey: 'jianpu.rhythm.pattern.four_eighth',
      beats: [0.5, 0.5, 0.5, 0.5],
      display: [
        { num: '5', octave: 0, underline: 1, dot: false },
        { num: '5', octave: 0, underline: 1, dot: false },
        { num: '5', octave: 0, underline: 1, dot: false },
        { num: '5', octave: 0, underline: 1, dot: false },
      ],
    },
    {
      nameKey: 'jianpu.rhythm.pattern.half_two_eighth',
      beats: [2, 0.5, 0.5],
      display: [
        { num: '5', octave: 0, underline: 0, dot: false },
        { num: '5', octave: 0, underline: 1, dot: false },
        { num: '5', octave: 0, underline: 1, dot: false },
      ],
    },
  ],
  advanced: [
    {
      nameKey: 'jianpu.rhythm.pattern.two_sixteenth_eighth',
      beats: [0.25, 0.25, 0.5, 1],
      display: [
        { num: '5', octave: 0, underline: 2, dot: false },
        { num: '5', octave: 0, underline: 2, dot: false },
        { num: '5', octave: 0, underline: 1, dot: false },
        { num: '5', octave: 0, underline: 0, dot: false },
      ],
    },
    {
      nameKey: 'jianpu.rhythm.pattern.dotted_eighth',
      beats: [1.5, 0.5, 1],
      display: [
        { num: '5', octave: 0, underline: 0, dot: true },
        { num: '5', octave: 0, underline: 1, dot: false },
        { num: '5', octave: 0, underline: 0, dot: false },
      ],
    },
    {
      nameKey: 'jianpu.rhythm.pattern.eighth_two_sixteenth',
      beats: [0.5, 0.25, 0.25, 1],
      display: [
        { num: '5', octave: 0, underline: 1, dot: false },
        { num: '5', octave: 0, underline: 2, dot: false },
        { num: '5', octave: 0, underline: 2, dot: false },
        { num: '5', octave: 0, underline: 0, dot: false },
      ],
    },
    {
      nameKey: 'jianpu.rhythm.pattern.four_sixteenth',
      beats: [0.25, 0.25, 0.25, 0.25],
      display: [
        { num: '5', octave: 0, underline: 2, dot: false },
        { num: '5', octave: 0, underline: 2, dot: false },
        { num: '5', octave: 0, underline: 2, dot: false },
        { num: '5', octave: 0, underline: 2, dot: false },
      ],
    },
  ],
}

// ===== 工具函数 =====
function shuffle<T>(arr: T[]): T[] {
  const result = [...arr]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

let questionCounter = 0
function nextId(): string {
  questionCounter++
  return `q-${questionCounter}-${Date.now().toString(36)}`
}

// ===== 出题生成器 =====

/** 识谱练习出题 */
export function genSightReading(level: JianpuLevel): JianpuQuestion[] {
  const ranges: Record<JianpuLevel, {
    nums: string[]; octaves: number[]; underlines: number[]; dots: boolean[]
  }> = {
    beginner: { nums: ['1', '2', '3', '4', '5', '6', '7'], octaves: [0], underlines: [0], dots: [false] },
    primary: { nums: ['1', '2', '3', '4', '5', '6', '7'], octaves: [0, 1, -1], underlines: [0, 1], dots: [false] },
    advanced: { nums: ['1', '2', '3', '4', '5', '6', '7', '0'], octaves: [0, 1, -1], underlines: [0, 1, 2], dots: [false, true] },
  }
  const r = ranges[level]
  const questions: JianpuQuestion[] = []
  let lastKey = ''

  while (questions.length < 10) {
    const num = pickRandom(r.nums)
    const oct = pickRandom(r.octaves)
    const ul = pickRandom(r.underlines)
    const dot = pickRandom(r.dots)
    const key = `${num}${oct}${ul}${dot}`
    if (key === lastKey) continue
    lastKey = key

    const note: JianpuNoteData = { num: num as JianpuNoteData['num'], octave: oct as JianpuNoteData['octave'], underline: ul as 0 | 1 | 2, dot }

    // 题目类型：辨识音名 或 辨识时值
    const askName = Math.random() > 0.5 && num !== '0'
    if (askName) {
      const correct = NOTE_NAMES[num]
      const allNames = Object.values(NOTE_NAMES)
      const distractors = shuffle(allNames.filter(n => n !== correct)).slice(0, 3)
      const options = shuffle([correct, ...distractors])
      questions.push({
        id: nextId(),
        kind: 'name',
        prompt: 'jianpu.sight.prompt_name',
        note,
        options,
        answer: correct,
        explanation: `jianpu.sight.explain_name`,
      })
    } else {
      const durKey = ul === 0 ? 'quarter' : ul === 1 ? 'eighth' : 'sixteenth'
      const correct = durKey
      const allDurKeys = Object.keys(DURATIONS)
      const distractorKeys = shuffle(allDurKeys.filter(k => k !== correct)).slice(0, 3)
      const options = shuffle([correct, ...distractorKeys])
      questions.push({
        id: nextId(),
        kind: 'duration',
        prompt: 'jianpu.sight.prompt_duration',
        note,
        options,
        answer: correct,
        explanation: 'jianpu.sight.explain_duration',
      })
    }
  }
  return questions
}

/** 听音练习出题 */
export function genEarTraining(level: JianpuLevel): JianpuQuestion[] {
  const ranges: Record<JianpuLevel, { notes: string[] }> = {
    beginner: { notes: ['1', '2', '3', '4', '5', '6', '7'] },
    primary: { notes: ['1', '2', '3', '4', '5', '6', '7', '1+', '2+', '3+', '4+', '5+', '6+', '7+', '1-', '2-', '3-', '4-', '5-', '6-', '7-'] },
    advanced: { notes: ['1', '2', '3', '4', '5', '6', '7', '1+', '2+', '3+', '4+', '5+', '6+', '7+', '1-', '2-', '3-', '4-', '5-', '6-', '7-'] },
  }
  const r = ranges[level]
  const questions: JianpuQuestion[] = []
  let lastKey = ''

  while (questions.length < 10) {
    const audioKey = pickRandom(r.notes)
    if (audioKey === lastKey) continue
    lastKey = audioKey

    const num = audioKey.replace(/[+-]/, '')
    const correct = NOTE_NAMES[num]
    const allNames = Object.values(NOTE_NAMES)
    const distractors = shuffle(allNames.filter(n => n !== correct)).slice(0, 3)
    const options = shuffle([correct, ...distractors])

    questions.push({
      id: nextId(),
      kind: 'ear',
      prompt: 'jianpu.ear.prompt',
      audioKey,
      options,
      answer: correct,
      explanation: 'jianpu.ear.explain',
    })
  }
  return questions
}

/** 节奏练习出题 */
export function genRhythm(level: JianpuLevel): JianpuQuestion[] {
  const pool = RHYTHM_PATTERNS[level]
  const allPatternKeys = [
    ...RHYTHM_PATTERNS.beginner,
    ...RHYTHM_PATTERNS.primary,
    ...RHYTHM_PATTERNS.advanced,
  ].map(p => p.nameKey)

  const questions: JianpuQuestion[] = []
  let lastName = ''

  for (let i = 0; i < 10; i++) {
    let pattern: RhythmPattern
    do {
      pattern = pickRandom(pool)
    } while (pattern.nameKey === lastName && pool.length > 1)
    lastName = pattern.nameKey

    const correct = pattern.nameKey
    const distractorKeys = shuffle(allPatternKeys.filter(k => k !== correct)).slice(0, 3)
    const options = shuffle([correct, ...distractorKeys])

    questions.push({
      id: nextId(),
      kind: 'rhythm',
      prompt: 'jianpu.rhythm.prompt',
      notes: pattern.display,
      rhythmBeats: pattern.beats,
      options,
      answer: correct,
      explanation: 'jianpu.rhythm.explain',
    })
  }
  return questions
}
