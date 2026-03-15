import { create } from 'zustand'
import type { Phase, TimerState } from '../../../shared/types'

export type Screen = 'room' | 'lobby' | 'session'

interface Store {
  screen: Screen
  roomCode: string | null
  partnerConnected: boolean
  phase: Phase
  remaining: number
  running: boolean
  block: number

  setScreen: (s: Screen) => void
  setRoom: (code: string) => void
  setPartnerConnected: (v: boolean) => void
  syncTimer: (state: TimerState) => void
  reset: () => void
}

export const useStore = create<Store>((set) => ({
  screen: 'room',
  roomCode: null,
  partnerConnected: false,
  phase: 'focus',
  remaining: 25 * 60,
  running: false,
  block: 1,

  setScreen: (screen) => set({ screen }),
  setRoom: (code) => set({ roomCode: code, screen: 'lobby' }),
  setPartnerConnected: (partnerConnected) => set({ partnerConnected }),
  syncTimer: ({ phase, remaining, running, block }) =>
    set({ phase, remaining, running, block }),
  reset: () =>
    set({
      screen: 'room',
      roomCode: null,
      partnerConnected: false,
      phase: 'focus',
      remaining: 25 * 60,
      running: false,
      block: 1,
    }),
}))
