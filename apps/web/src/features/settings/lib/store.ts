import { create } from 'zustand'

interface SettingsState {
  activeDialog: "project" | "account" | null
  projectId: string | null
  openProjectSettings: (projectId: string) => void
  openAccountSettings: () => void
  closeSettings: () => void
}

export const useSettingsStore = create<SettingsState>((set) => ({
  activeDialog: null,
  projectId: null,
  openProjectSettings: (projectId) => set({ activeDialog: "project", projectId }),
  openAccountSettings: () => set({ activeDialog: "account", projectId: null }),
  closeSettings: () => set({ activeDialog: null, projectId: null }),
}))
