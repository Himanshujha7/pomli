export type Phase = 'focus' | 'short_break' | 'long_break'

export interface TimerState {
  phase: Phase
  remaining: number // seconds
  running: boolean
  block: number // 1–4 focus block count
}

export interface RoomState {
  code: string
  timer: TimerState
  userCount: number
}

// Client → Server
export interface ClientToServerEvents {
  'room:create': (cb: (state: RoomState) => void) => void
  'room:join': (code: string, cb: (state: RoomState | null) => void) => void
  'timer:start': () => void
  'timer:pause': () => void
  'timer:skip': () => void
  'room:leave': () => void
}

// Server → Client
export interface ServerToClientEvents {
  'room:partner_connected': () => void
  'room:partner_disconnected': () => void
  'timer:sync': (state: TimerState) => void
  'timer:phase_changed': (phase: Phase) => void
}
