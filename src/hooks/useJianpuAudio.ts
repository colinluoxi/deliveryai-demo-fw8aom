import { useCallback, useEffect, useRef, useState } from 'react'
import { NOTE_FREQ } from '@/data/jianpu'

/**
 * Web Audio API 音频合成 hook — 钢琴近似音色（triangle 波 + ADSR 包络）
 * - AudioContext 懒创建：首次用户手势点击播放时才 new AudioContext()
 * - 能力探测：isAudioAvailable 检测浏览器是否支持 Web Audio API
 * - 精确调度：旋律/节奏用 ctx.currentTime 调度，降低时序漂移
 */
export function useJianpuAudio() {
  const ctxRef = useRef<AudioContext | null>(null)
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([])
  const [isPlaying, setIsPlaying] = useState(false)

  const isAudioAvailable = !!(typeof window !== 'undefined' && (window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext))

  const getCtx = useCallback((): AudioContext | null => {
    if (!isAudioAvailable) return null
    if (!ctxRef.current) {
      try {
        const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        ctxRef.current = new Ctor()
      } catch {
        return null
      }
    }
    if (ctxRef.current.state === 'suspended') {
      void ctxRef.current.resume()
    }
    return ctxRef.current
  }, [isAudioAvailable])

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(t => clearTimeout(t))
    timersRef.current = []
  }, [])

  const playNote = useCallback((audioKey: string, duration = 0.6) => {
    const ctx = getCtx()
    if (!ctx) return
    const freq = NOTE_FREQ[audioKey]
    if (!freq) return

    try {
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, now)
      // ADSR 包络
      gain.gain.setValueAtTime(0, now)
      gain.gain.linearRampToValueAtTime(0.3, now + 0.01) // Attack
      gain.gain.exponentialRampToValueAtTime(0.15, now + 0.1) // Decay
      gain.gain.setValueAtTime(0.15, now + duration * 0.6) // Sustain
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration) // Release
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + duration)
    } catch {
      // 音频失败时静默，不阻塞主流程
    }
  }, [getCtx])

  const playMelody = useCallback((keys: string[], bpm = 120) => {
    const ctx = getCtx()
    if (!ctx) return
    const beat = 60 / bpm
    clearTimers()
    setIsPlaying(true)

    keys.forEach((key, i) => {
      const startTime = i * beat * 0.5
      const timer = setTimeout(() => playNote(key, beat * 0.45), startTime * 1000)
      timersRef.current.push(timer)
    })

    // 结束播放态
    const totalTime = keys.length * beat * 0.5 * 1000 + 500
    const endTimer = setTimeout(() => setIsPlaying(false), totalTime)
    timersRef.current.push(endTimer)
  }, [getCtx, playNote, clearTimers])

  const playRhythm = useCallback((beats: number[], bpm = 90) => {
    const ctx = getCtx()
    if (!ctx) return
    const beat = 60 / bpm
    clearTimers()
    setIsPlaying(true)

    let elapsed = 0
    beats.forEach((b) => {
      if (b > 0) {
        const timer = setTimeout(() => playNote('5', (beat * 0.8) / b), elapsed * 1000)
        timersRef.current.push(timer)
      }
      elapsed += beat * b
    })

    const totalTime = elapsed * 1000 + 300
    const endTimer = setTimeout(() => setIsPlaying(false), totalTime)
    timersRef.current.push(endTimer)
  }, [getCtx, playNote, clearTimers])

  const stopPlayback = useCallback(() => {
    clearTimers()
    setIsPlaying(false)
  }, [clearTimers])

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      clearTimers()
      if (ctxRef.current) {
        try {
          void ctxRef.current.close()
        } catch {
          // 忽略关闭错误
        }
        ctxRef.current = null
      }
    }
  }, [clearTimers])

  return {
    isAudioAvailable,
    isPlaying,
    playNote,
    playMelody,
    playRhythm,
    stopPlayback,
  }
}
