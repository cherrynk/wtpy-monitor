import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const AUTH_KEY = 'wt_console_user'

interface AuthState {
  user: string | null
  token: string | null
  setUser: (name: string | null) => void
  setToken: (token: string | null) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setUser: (name) => set({ user: name }),
      setToken: (token) => set({ token }),
      logout: () => set({ user: null, token: null }),
    }),
    { name: AUTH_KEY }
  )
)
