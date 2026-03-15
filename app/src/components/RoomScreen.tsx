import { useState } from 'react'
import { getSocket } from '../lib/socket'
import { useStore } from '../store'

export function RoomScreen() {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { setRoom, syncTimer } = useStore()

  function handleCreate() {
    setLoading(true)
    const socket = getSocket()
    socket.emit('room:create', (state) => {
      syncTimer(state.timer)
      setRoom(state.code)
      setLoading(false)
    })
  }

  function handleJoin() {
    if (code.trim().length < 4) { setError('Enter a valid room code'); return }
    setLoading(true)
    setError('')
    const socket = getSocket()
    socket.emit('room:join', code.trim(), (state) => {
      if (!state) { setError('Room not found or full'); setLoading(false); return }
      syncTimer(state.timer)
      setRoom(state.code)
      useStore.getState().setPartnerConnected(true)
      useStore.getState().setScreen('session')
      setLoading(false)
    })
  }

  return (
    <div className="screen room-screen">
      <div className="wordmark">pomli</div>
      <p className="subtitle">study together, distraction-free</p>

      <button className="btn-primary" onClick={handleCreate} disabled={loading}>
        {loading ? '…' : 'Create a Room'}
      </button>

      <div className="divider"><span>or join one</span></div>

      <div className="join-row">
        <input
          className="code-input"
          placeholder="ROOM CODE"
          value={code}
          maxLength={8}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
        />
        <button className="btn-icon" onClick={handleJoin} disabled={loading}>→</button>
      </div>

      {error && <p className="error">{error}</p>}
    </div>
  )
}
