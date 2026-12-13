import type { JianpuNoteData } from '@/types'
import { NOTE_NAMES } from '@/data/jianpu'

const DURATION_LABELS: Record<number, string> = {
  0: '四分音符',
  1: '八分音符',
  2: '十六分音符',
}

/** 渲染单个简谱符号（HTML+CSS 方案，非 SVG/图片/字体） */
export function JianpuNote({ note }: { note: JianpuNoteData }) {
  const { num, octave, underline, dot } = note
  const isRest = num === '0'

  // 可访问性 aria-label
  const noteName = NOTE_NAMES[num] || '休止符'
  const durationLabel = DURATION_LABELS[underline] || '四分音符'
  const octaveLabel = octave > 0 ? '高音' : octave < 0 ? '低音' : '中音'
  const ariaLabel = isRest ? `休止符，${durationLabel}` : `${octaveLabel}${noteName}，${durationLabel}${dot ? '，附点' : ''}`

  return (
    <span className="jianpu-note" role="img" aria-label={ariaLabel}>
      {/* 高音点占位行 */}
      <span className="jianpu-dot-top">
        {octave > 0 ? '●' : '\u00A0'}
      </span>
      {/* 数字行 + 附点 */}
      <span className="jianpu-num">
        {num}
        {dot && <span className="jianpu-dot-right" />}
      </span>
      {/* 低音点行 */}
      <span className="jianpu-dot-bottom">
        {octave < 0 ? '●' : '\u00A0'}
      </span>
      {/* 下划线（时值） */}
      {underline > 0 && Array.from({ length: underline }).map((_, i) => (
        <span key={i} className="jianpu-underline" />
      ))}
    </span>
  )
}

/** 渲染简谱片段（多个音符） */
export function JianpuNotes({ notes }: { notes: JianpuNoteData[] }) {
  return (
    <span className="flex flex-wrap items-end gap-1" role="img" aria-label="简谱片段">
      {notes.map((note, i) => (
        <JianpuNote key={i} note={note} />
      ))}
    </span>
  )
}
