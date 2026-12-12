import { create } from 'zustand'

type LogoutState = {
  hasLoggedOut: boolean
  setHasLoggedOut: (hasLoggedOut: boolean) => void
}

// Distingue salir a propósito de que la sesión venza: en ambos casos la sesión queda en null.
export const useLogoutStore = create<LogoutState>()((set) => ({
  hasLoggedOut: false,
  setHasLoggedOut: (hasLoggedOut) => set({ hasLoggedOut }),
}))
