import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { loadJSON, saveJSON, uid } from '../lib/storage'

const AuthContext = createContext(null)

const DEFAULT_USERS = [
  { id: 'u_admin', nama: 'Administrator', username: 'admin', password: 'admin123', role: 'admin' },
]

// NOTE: this is a lightweight, local-only auth for a single-office tool.
// Passwords are stored in plain text in the browser's localStorage — fine for
// an internal LAN tool with trusted users, NOT fine if this is ever exposed
// to the public internet. Swap this out for a real backend + hashing before that.
export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => loadJSON('users', DEFAULT_USERS))
  const [currentUser, setCurrentUser] = useState(() => loadJSON('session', null))

  useEffect(() => { saveJSON('users', users) }, [users])
  useEffect(() => { saveJSON('session', currentUser) }, [currentUser])

  const login = useCallback((username, password) => {
    const found = users.find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password
    )
    if (!found) return { ok: false, message: 'Username atau password salah.' }
    setCurrentUser({ id: found.id, nama: found.nama, username: found.username, role: found.role })
    return { ok: true }
  }, [users])

  const logout = useCallback(() => setCurrentUser(null), [])

  const registerUser = useCallback((nama, username, password) => {
    const exists = users.some((u) => u.username.toLowerCase() === username.trim().toLowerCase())
    if (exists) return { ok: false, message: 'Username sudah dipakai.' }
    const newUser = { id: uid('user'), nama, username: username.trim(), password, role: 'staff' }
    setUsers((prev) => [...prev, newUser])
    return { ok: true }
  }, [users])

  return (
    <AuthContext.Provider value={{ currentUser, users, login, logout, registerUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam <AuthProvider>')
  return ctx
}
