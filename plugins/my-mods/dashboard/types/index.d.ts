export type DashboardTokens = {
  input: number
  output: number
  cacheRead: number
  cacheWrite: number
  requests: number
}

export type DashboardRunning = { id: string; tool: string; label: string }

export type DashboardFile = { path: string; tool: string; at: number }

export type DashboardNote = { id: number; text: string; at: number }

export type DashboardNotes = { list: DashboardNote[] }

declare module 'claude-code' {
  interface PluginState {
    dashboard: {
      tokens: Shaped<DashboardTokens>
      running: Shaped<DashboardRunning[]>
      files: Shaped<DashboardFile[]>
      notes: Shaped<DashboardNotes>
      isOpen: boolean
      tab: 'status' | 'notes'
    }
  }
}
