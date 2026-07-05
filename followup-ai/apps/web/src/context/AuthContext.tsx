import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

type User = {
  name: string
  email: string
  avatar: string
}

type AuthContextType = {
  user: User | null
  isAuthenticated: boolean
  login: () => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

const DEMO_USER: User = {
  name: 'Alex Rivera',
  email: 'alex@followup.ai',
  avatar: 'AR',
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(DEMO_USER)

  const login = useCallback(() => setUser(DEMO_USER), [])
  const logout = useCallback(() => setUser(null), [])

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
