import { createServer } from 'http'
import { Server } from 'socket.io'
import type { ClientToServerEvents, ServerToClientEvents, TimerState, Phase, RoomState } from '../../shared/types'

const PHASE_DURATIONS: Record<Phase, number> = {
  focus: 25 * 60,
  short_break: 5 * 60,
  long_break: 15 * 60,
}

interface Room {
  code: string
  timer: TimerState
  interval: ReturnType<typeof setInterval> | null
  userCount: number
}

const rooms = new Map<string, Room>()

function generateCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

function defaultTimer(): TimerState {
  return { phase: 'focus', remaining: PHASE_DURATIONS.focus, running: false, block: 1 }
}

function nextPhase(timer: TimerState): Pick<TimerState, 'phase' | 'remaining' | 'block'> {
  if (timer.phase === 'focus') {
    const block = timer.block + 1
    if (block > 4) return { phase: 'long_break', remaining: PHASE_DURATIONS.long_break, block: 1 }
    return { phase: 'short_break', remaining: PHASE_DURATIONS.short_break, block }
  }
  return { phase: 'focus', remaining: PHASE_DURATIONS.focus, block: timer.block }
}

const httpServer = createServer()
const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: { origin: '*' },
})

io.on('connection', (socket) => {
  let currentRoom: string | null = null

  function leaveRoom() {
    if (!currentRoom) return
    const room = rooms.get(currentRoom)
    if (room) {
      room.userCount--
      socket.to(currentRoom).emit('room:partner_disconnected')
      if (room.userCount <= 0) {
        if (room.interval) clearInterval(room.interval)
        rooms.delete(currentRoom)
      }
    }
    socket.leave(currentRoom)
    currentRoom = null
  }

  function stopTimer(room: Room) {
    room.timer.running = false
    if (room.interval) {
      clearInterval(room.interval)
      room.interval = null
    }
  }

  socket.on('room:create', (cb) => {
    const code = generateCode()
    const room: Room = { code, timer: defaultTimer(), interval: null, userCount: 1 }
    rooms.set(code, room)
    socket.join(code)
    currentRoom = code
    cb({ code, timer: { ...room.timer }, userCount: room.userCount })
  })

  socket.on('room:join', (code, cb) => {
    const upper = code.toUpperCase()
    const room = rooms.get(upper)
    if (!room || room.userCount >= 2) { cb(null); return }
    room.userCount++
    socket.join(upper)
    currentRoom = upper
    socket.to(upper).emit('room:partner_connected')
    cb({ code: upper, timer: { ...room.timer }, userCount: room.userCount })
  })

  socket.on('timer:start', () => {
    if (!currentRoom) return
    const room = rooms.get(currentRoom)
    if (!room || room.timer.running) return
    room.timer.running = true
    const code = currentRoom
    room.interval = setInterval(() => {
      const r = rooms.get(code)
      if (!r) return
      r.timer.remaining--
      if (r.timer.remaining <= 0) {
        const next = nextPhase(r.timer)
        Object.assign(r.timer, next)
        stopTimer(r)
        io.to(code).emit('timer:phase_changed', r.timer.phase)
      }
      io.to(code).emit('timer:sync', { ...r.timer })
    }, 1000)
    io.to(currentRoom).emit('timer:sync', { ...room.timer })
  })

  socket.on('timer:pause', () => {
    if (!currentRoom) return
    const room = rooms.get(currentRoom)
    if (!room) return
    stopTimer(room)
    io.to(currentRoom).emit('timer:sync', { ...room.timer })
  })

  socket.on('timer:skip', () => {
    if (!currentRoom) return
    const room = rooms.get(currentRoom)
    if (!room) return
    stopTimer(room)
    const next = nextPhase(room.timer)
    Object.assign(room.timer, next)
    io.to(currentRoom).emit('timer:sync', { ...room.timer })
    io.to(currentRoom).emit('timer:phase_changed', room.timer.phase)
  })

  socket.on('room:leave', leaveRoom)
  socket.on('disconnect', leaveRoom)
})

const PORT = process.env.PORT || 3001
httpServer.listen(PORT, () => console.log(`pomli server on :${PORT}`))
