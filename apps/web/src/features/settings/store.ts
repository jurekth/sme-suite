import { create } from 'zustand'

interface SettingsState {
  isOpen: boolean
  projectId: string | null
  openSettings: (projectId: string) => void
  closeSettings: () => void
}

export const useSettingsStore = create<SettingsState>((set) => ({
  isOpen: false,
  projectId: null,
  openSettings: (projectId) => set({ isOpen: true, projectId }),
  closeSettings: () => set({ isOpen: false, projectId: null }),
}))
