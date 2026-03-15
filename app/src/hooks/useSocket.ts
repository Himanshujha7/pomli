import { useEffect } from 'react'
import { getSocket } from '../lib/socket'
import { useStore } from '../store'

export function useSocketEvents() {
  const { syncTimer, setPartnerConnected, setScreen } = useStore()

  useEffect(() => {
    const socket = getSocket()
    if (!socket.connected) socket.connect()

    socket.on('timer:sync', syncTimer)
    socket.on('timer:phase_changed', () => {})
    socket.on('room:partner_connected', () => {
      setPartnerConnected(true)
      setScreen('session')
    })
    socket.on('room:partner_disconnected', () => {
      setPartnerConnected(false)
    })

    return () => {
      socket.off('timer:sync', syncTimer)
      socket.off('room:partner_connected')
      socket.off('room:partner_disconnected')
      socket.off('timer:phase_changed')
    }
  }, [syncTimer, setPartnerConnected, setScreen])
}
