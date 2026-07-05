import { create } from 'zustand'

type ThemeStore = {
  theme: 'light' | 'dark'
  toggle: () => void
  setTheme: (t: 'light' | 'dark') => void
}

export const useTheme = create<ThemeStore>((set) => ({
  theme: 'light',
  toggle: () => set((s) => {
    const next = s.theme === 'light' ? 'dark' : 'light'
    document.documentElement.classList.toggle('dark', next === 'dark')
    return { theme: next }
  }),
  setTheme: (t) => {
    document.documentElement.classList.toggle('dark', t === 'dark')
    set({ theme: t })
  },
}))
