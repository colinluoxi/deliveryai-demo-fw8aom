export type OrderStage = 'submitted' | 'accepted' | 'cooking' | 'served'
export type ViewName = 'home' | 'welcome' | 'menu' | 'order' | 'checkout' | 'migrator' | 'jianpu'

export interface Product {
  id: string
  name: string
  description: string
  category: string
  price: number
  image: string
  badge?: string
  orderedCount?: number
  options?: {
    portion?: string[]
    flavor?: string[]
    spicy?: string[]
  }
}

export interface CartItem {
  uid: string
  productId: string
  name: string
  price: number
  quantity: number
  image: string
  spec: string
  orderedBy: string
}

export interface OrderItem extends CartItem {
  stage: OrderStage
  cancelState?: 'requested' | 'approved'
}

export interface ServiceRequest {
  id: string
  type: string
  createdAt: string
  status: 'waiting' | 'responded'
}

export interface AppState {
  view: ViewName
  table: string | null
  diners: string[]
  cart: CartItem[]
  orderItems: OrderItem[]
  orderStage: OrderStage
  soldOut: string[]
  services: ServiceRequest[]
  paid: boolean
  lastMessage: string
}

export type AppAction =
  | { type: 'BIND_TABLE'; table: string }
  | { type: 'SET_VIEW'; view: ViewName }
  | { type: 'ADD_CART'; item: CartItem }
  | { type: 'CHANGE_QTY'; uid: string; delta: number }
  | { type: 'SUBMIT_ORDER' }
  | { type: 'SET_STAGE'; stage: OrderStage }
  | { type: 'TOGGLE_SOLD_OUT'; productId: string }
  | { type: 'CALL_SERVICE'; service: string }
  | { type: 'RESPOND_SERVICES' }
  | { type: 'REQUEST_CANCEL'; uid: string }
  | { type: 'PAY' }
  | { type: 'RESET' }
  | { type: 'SET_MESSAGE'; message: string }

// ===== 简谱学习模块领域类型 =====

/** 简谱数字：1-7 基本音，0 休止符 */
export type JianpuNum = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7'
/** 八度：1 高音点 / 0 中音 / -1 低音点 */
export type Octave = -1 | 0 | 1
/** 难度三级 */
export type JianpuLevel = 'beginner' | 'primary' | 'advanced'
/** 练习模块标识 */
export type JianpuModule = 'sight-reading' | 'ear-training' | 'rhythm'
/** 简谱模块内子页面 */
export type JianpuPage = 'home' | 'basics' | 'sight-reading' | 'ear-training' | 'rhythm' | 'progress'

/** 单个简谱符号 */
export interface JianpuNoteData {
  num: JianpuNum
  octave: Octave
  underline: 0 | 1 | 2
  dot: boolean
}

/** 练习题（三模块共用） */
export interface JianpuQuestion {
  id: string
  kind: 'name' | 'duration' | 'ear' | 'rhythm'
  prompt: string
  note?: JianpuNoteData
  notes?: JianpuNoteData[]
  audioKey?: string
  rhythmBeats?: number[]
  options: string[]
  answer: string
  explanation: string
}

/** 练习运行态 */
export interface PracticeSession {
  module: JianpuModule
  level: JianpuLevel
  questions: JianpuQuestion[]
  current: number
  phase: 'select_difficulty' | 'practicing' | 'showing_feedback' | 'showing_result'
  selected: string | null
  correctCount: number
  startedAt: number
  earPlaysLeft?: number
}

/** 持久化成绩记录 */
export interface PracticeRecord {
  module: JianpuModule
  level: JianpuLevel
  correct: number
  total: number
  accuracy: number
  durationSec: number
  finishedAt: string
}
