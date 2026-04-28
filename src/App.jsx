import './App.css'
import Board from './components/Board'
import Login from './components/Login'
import { useAuth } from './hooks/useAuth'

export default function App() {
  const { user, signIn, signUp, signOut } = useAuth()

  if (!user) return <Login onSignIn={signIn} onSignUp={signUp} />

  return <Board user={user} onSignOut={signOut} />
}
