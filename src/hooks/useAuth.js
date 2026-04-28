import { useState, useEffect, useCallback } from 'react'

const USERS_KEY = 'apt-users'
const SESSION_KEY = 'apt-session'

async function hash(str) {
  const data = new TextEncoder().encode(str)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

function loadUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY)) || {} } catch { return {} }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export function useAuth() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)) } catch { return null }
  })

  useEffect(() => {
    if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user))
    else localStorage.removeItem(SESSION_KEY)
  }, [user])

  const signUp = useCallback(async (username, password) => {
    const name = username.trim().toLowerCase()
    if (!name || !password) throw new Error('Username and password are required')
    if (password.length < 6) throw new Error('Password must be at least 6 characters')
    const users = loadUsers()
    if (users[name]) throw new Error('That username is already taken')
    users[name] = { passwordHash: await hash(password), createdAt: Date.now() }
    saveUsers(users)
    setUser({ username: name })
  }, [])

  const signIn = useCallback(async (username, password) => {
    const name = username.trim().toLowerCase()
    const users = loadUsers()
    const record = users[name]
    if (!record) throw new Error('No account found for that username')
    if (record.passwordHash !== await hash(password)) throw new Error('Incorrect password')
    setUser({ username: name })
  }, [])

  const signOut = useCallback(() => setUser(null), [])

  return { user, signUp, signIn, signOut }
}
