import { create } from 'zustand'

type UIStore = {
  sidebarOpen: boolean
  chatPanelOpen: boolean
  toggleSidebar: () => void
  setSidebarOpen: (v: boolean) => void
  setChatPanelOpen: (v: boolean) => void
}

export const useUI = create<UIStore>((set) => ({
  sidebarOpen: true,
  chatPanelOpen: false,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (v) => set({ sidebarOpen: v }),
  setChatPanelOpen: (v) => set({ chatPanelOpen: v }),
}))
