import './App.css'
import { useStore } from './store'
import { useSocketEvents } from './hooks/useSocket'
import { RoomScreen } from './components/RoomScreen'
import { LobbyScreen } from './components/LobbyScreen'
import { SessionScreen } from './components/SessionScreen'

function App() {
  const screen = useStore((s) => s.screen)
  useSocketEvents()

  return (
    <div className="widget">
      {screen === 'room' && <RoomScreen />}
      {screen === 'lobby' && <LobbyScreen />}
      {screen === 'session' && <SessionScreen />}
    </div>
  )
}

export default App
