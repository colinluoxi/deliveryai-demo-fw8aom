import { useCallback, useMemo, useState } from 'react'
import type { JianpuModule, PracticeRecord } from '@/types'

const STORAGE_KEY = 'jianpu-progress'
const MAX_RECORDS = 200

/** 探测 localStorage 是否可用（隐私模式等场景可能抛错） */
function isStorageAvailable(): boolean {
  try {
    const k = '__test__'
    localStorage.setItem(k, '1')
    localStorage.removeItem(k)
    return true
  } catch {
    return false
  }
}

/** 惰性读取 localStorage 中的进度记录 */
function loadRecords(): PracticeRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed as PracticeRecord[] : []
  } catch {
    return []
  }
}

export interface ProgressSummary {
  totalPractice: number
  avgAccuracy: number
  perfectCount: number
  moduleBest: Partial<Record<JianpuModule, PracticeRecord>>
}

/**
 * 简谱学习进度持久化 hook
 * - localStorage 不可用时降级为内存态，不阻塞练习功能
 * - 最多保存 200 条记录，新记录 unshift 到队首
 */
export function useJianpuProgress() {
  const storageAvailable = useMemo(() => isStorageAvailable(), [])
  const [records, setRecords] = useState<PracticeRecord[]>(() => {
    if (!storageAvailable) return []
    return loadRecords()
  })

  const addRecord = useCallback((record: PracticeRecord) => {
    setRecords(prev => {
      const next = [record, ...prev].slice(0, MAX_RECORDS)
      if (storageAvailable) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        } catch {
          // 写入失败时静默，内存态仍保留
        }
      }
      return next
    })
  }, [storageAvailable])

  const clearRecords = useCallback(() => {
    setRecords([])
    if (storageAvailable) {
      try {
        localStorage.removeItem(STORAGE_KEY)
      } catch {
        // 忽略
      }
    }
  }, [storageAvailable])

  const summary: ProgressSummary = useMemo(() => {
    const totalPractice = records.length
    const avgAccuracy = totalPractice > 0
      ? Math.round(records.reduce((s, r) => s + r.accuracy, 0) / totalPractice)
      : 0
    const perfectCount = records.filter(r => r.accuracy === 100).length

    const moduleBest: Partial<Record<JianpuModule, PracticeRecord>> = {}
    for (const r of records) {
      if (!moduleBest[r.module] || r.accuracy > moduleBest[r.module]!.accuracy) {
        moduleBest[r.module] = r
      }
    }

    return { totalPractice, avgAccuracy, perfectCount, moduleBest }
  }, [records])

  return {
    records,
    summary,
    storageAvailable,
    addRecord,
    clearRecords,
  }
}
