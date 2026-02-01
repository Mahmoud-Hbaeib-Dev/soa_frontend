import { createContext, useContext, useState, useCallback } from 'react'

const STORAGE_KEY = 'maybadal_admin'

const AdminContext = createContext(null)

export function AdminProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    try {
      const s = sessionStorage.getItem(STORAGE_KEY)
      return s ? JSON.parse(s) : null
    } catch {
      return null
    }
  })

  const adminLogin = useCallback((credentials) => {
    setAdmin(credentials)
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(credentials))
  }, [])

  const adminLogout = useCallback(() => {
    setAdmin(null)
    sessionStorage.removeItem(STORAGE_KEY)
  }, [])

  return (
    <AdminContext.Provider
      value={{
        admin,
        adminLogin,
        adminLogout,
        isAdminLoggedIn: !!admin,
      }}
    >
      {children}
    </AdminContext.Provider>
  )
}

export function useAdminAuth() {
  const ctx = useContext(AdminContext)
  if (!ctx) throw new Error('useAdminAuth must be used within AdminProvider')
  return ctx
}
