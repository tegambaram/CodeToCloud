import { createContext, useContext, useState } from 'react'

// Stub auth context. Swap the two functions below for real Supabase calls:
//   supabase.auth.signInWithPassword({ email, password })
//   supabase.auth.signUp({ email, password })
// and store the returned session.access_token as `token`.

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)

  async function login(email, password, role) {
    await new Promise((res) => setTimeout(res, 400))
    const fakeUser = { id: role === 'vendor' ? 'v1' : 'c_demo', email, role }
    setUser(fakeUser)
    setToken('mock-jwt-token')
    return fakeUser
  }

  function logout() {
    setUser(null)
    setToken(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
