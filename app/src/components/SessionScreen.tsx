import { useStore } from '../store'
import { getSocket } from '../lib/socket'

const PHASE_LABEL: Record<string, string> = {
  focus: 'focus',
  short_break: 'short break',
  long_break: 'long break',
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export function SessionScreen() {
  const { phase, remaining, running, block, partnerConnected, reset } = useStore()
  const socket = getSocket()
  const isFocus = phase === 'focus'

  function handleLeave() {
    socket.emit('room:leave')
    reset()
  }

  return (
    <div className={`screen session-screen ${isFocus ? 'mode-focus' : 'mode-break'}`}>
      <div className="session-header">
        <div className="presence-row">
          <span className="dot dot-self" />
          <span className="presence-label">you</span>
          <span className="dot dot-partner" style={{ opacity: partnerConnected ? 1 : 0.25 }} />
          <span className="presence-label" style={{ opacity: partnerConnected ? 1 : 0.4 }}>
            {partnerConnected ? 'partner' : 'partner offline'}
          </span>
        </div>
        <button className="btn-leave" onClick={handleLeave} title="Leave room">✕</button>
      </div>

      <div className="phase-label">{PHASE_LABEL[phase]}</div>
      <div className="timer-display">{formatTime(remaining)}</div>

      {isFocus && (
        <div className="block-label">block {block} of 4</div>
      )}

      {!isFocus && (
        <div className="break-hint">say hi :)</div>
      )}

      <div className="controls">
        <button
          className="btn-control"
          onClick={() => socket.emit(running ? 'timer:pause' : 'timer:start')}
        >
          {running ? '⏸' : '▶'}
        </button>
        <button className="btn-control btn-skip" onClick={() => socket.emit('timer:skip')}>
          ⏭
        </button>
      </div>
    </div>
  )
}
