import { useCallback, useEffect, useState } from 'react'
import type { JianpuPage } from '@/types'

const PREFIX = '#/jianpu'

const SUB_PAGES: JianpuPage[] = ['home', 'basics', 'sight-reading', 'ear-training', 'rhythm', 'progress']

/** 从 hash 解析简谱模块子页面 */
function hashToJianpuPage(hash: string): JianpuPage {
  if (hash === PREFIX || hash === `${PREFIX}/`) return 'home'
  if (hash.startsWith(`${PREFIX}/`)) {
    const sub = hash.slice(PREFIX.length + 1)
    if ((SUB_PAGES as string[]).includes(sub)) {
      return sub as JianpuPage
    }
  }
  return 'home'
}

/** 子页面 → hash */
function jianpuPageToHash(page: JianpuPage): string {
  return page === 'home' ? PREFIX : `${PREFIX}/${page}`
}

/**
 * 简谱模块内子路由 hook — 子页面 ↔ hash 子路径双向同步
 * - 仅在 state.view === 'jianpu' 时由 JianpuApp 挂载启用
 * - 支持前进/后退（hashchange 监听）
 * - 未知子路径归一为 home 并 replaceState 纠正
 */
export function useJianpuHashRoute() {
  const [page, setPage] = useState<JianpuPage>(() => {
    if (typeof window === 'undefined') return 'home'
    return hashToJianpuPage(window.location.hash)
  })

  // 子页面 → hash（pushState 语义，生成历史记录）
  const navigate = useCallback((target: JianpuPage) => {
    const hash = jianpuPageToHash(target)
    if (window.location.hash === hash) return
    window.location.hash = hash
  }, [])

  // hash → 子页面（响应浏览器前进/后退与手动改地址）
  useEffect(() => {
    const handler = () => {
      const target = hashToJianpuPage(window.location.hash)
      // 纠正未知子路径
      if (window.location.hash !== jianpuPageToHash(target)) {
        window.history.replaceState(null, '', jianpuPageToHash(target))
      }
      setPage(prev => prev !== target ? target : prev)
    }
    window.addEventListener('hashchange', handler)
    return () => window.removeEventListener('hashchange', handler)
  }, [])

  return { page, navigate }
}
