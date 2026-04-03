import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { IUser } from '../types/user.types'
import { clearEnglishAgentHasConfigCookie } from '../utils/englishAgentConfigCookie'

type AuthState = {
  user: IUser | null
  setUser: (user: IUser) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      setUser: (user) => set({ user }),
      logout: () => {
        const id = get().user?.id
        if (id) clearEnglishAgentHasConfigCookie(id)
        set({ user: null })
      },
    }),
    {
      name: 'vansi-auth',
      partialize: (state) => ({ user: state.user }),
    },
  ),
)
