import { useStore } from '../store'
import { getSocket } from '../lib/socket'

export function LobbyScreen() {
  const { roomCode, reset } = useStore()

  function handleLeave() {
    getSocket().emit('room:leave')
    reset()
  }

  return (
    <div className="screen lobby-screen">
      <div className="wordmark">pomli</div>

      <div className="lobby-code-label">your room code</div>
      <div className="lobby-code">{roomCode}</div>

      <div className="presence waiting">
        <span className="dot dot-pulse" />
        waiting for your partner…
      </div>

      <button className="btn-ghost" onClick={handleLeave}>Leave</button>
    </div>
  )
}
