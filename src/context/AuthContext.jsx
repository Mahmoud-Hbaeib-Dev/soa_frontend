import { createContext, useContext, useState, useCallback, useEffect } from 'react'

const CLIENT_KEY = 'maybadal_client'
const TOKEN_KEY = 'maybadal_token'

function readStored() {
  try {
    const s = localStorage.getItem(CLIENT_KEY)
    const client = s ? JSON.parse(s) : null
    const token = localStorage.getItem(TOKEN_KEY)
    return { client, token }
  } catch {
    return { client: null, token: null }
  }
}

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [client, setClient] = useState(() => readStored().client)
  const [token, setToken] = useState(() => readStored().token)

  useEffect(() => {
    const sync = () => {
      const { client: c, token: t } = readStored()
      setClient(c)
      setToken(t)
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const login = useCallback((user, jwt) => {
    setClient(user)
    setToken(jwt)
    localStorage.setItem(CLIENT_KEY, JSON.stringify(user))
    if (jwt) localStorage.setItem(TOKEN_KEY, jwt)
  }, [])

  const logout = useCallback(() => {
    setClient(null)
    setToken(null)
    localStorage.removeItem(CLIENT_KEY)
    localStorage.removeItem(TOKEN_KEY)
  }, [])

  return (
    <AuthContext.Provider value={{ client, token, login, logout, isLoggedIn: !!client }}>
      {children}
    </AuthContext.Provider>
  )
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
