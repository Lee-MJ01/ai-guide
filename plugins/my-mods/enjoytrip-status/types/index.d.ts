export type TripInfo = {
  branch: string
  isDirty: boolean
  isMissing: boolean
  phase: string
  updated: string
  todos: string[]
}

declare module 'claude-code' {
  interface PluginState {
    'enjoytrip-status': { info: Shaped<TripInfo | null> }
  }
}
