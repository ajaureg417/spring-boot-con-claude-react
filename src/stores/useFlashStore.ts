import { create } from 'zustand'

export type FlashType = 'success' | 'error'

export type Flash = {
  id: number
  type: FlashType
  text: string
}

type FlashState = {
  messages: Flash[]
  showFlash: (type: FlashType, text: string) => void
  dismissFlash: (id: number) => void
}

let nextId = 1

export const useFlashStore = create<FlashState>()((set) => ({
  messages: [],
  showFlash: (type, text) => {
    const message = { id: nextId++, type, text }
    set((state) => ({ messages: [...state.messages, message] }))
  },
  dismissFlash: (id) => set((state) => ({ messages: state.messages.filter((message) => message.id !== id) })),
}))
