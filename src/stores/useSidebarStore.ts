import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type SidebarState = {
  isOpen: boolean
  toggle: () => void
}

// Preferencia de escritorio, compartida por todos los listados y recordada al recargar.
export const useSidebarStore = create<SidebarState>()(
  persist(
    (set) => ({
      isOpen: true,
      toggle: () => set((state) => ({ isOpen: !state.isOpen })),
    }),
    { name: 'filter-sidebar' },
  ),
)
