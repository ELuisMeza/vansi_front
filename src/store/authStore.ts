import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { IUser } from '../types/user.types'

type AuthState = {
  user: IUser | null
  setUser: (user: IUser) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      logout: () => set({ user: null }),
    }),
    {
      name: 'vansi-auth',
      partialize: (state) => ({ user: state.user }),
    },
  ),
)
