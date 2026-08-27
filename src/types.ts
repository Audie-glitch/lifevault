export type Kind = 'paper' | 'key' | 'account' | 'other'

export type VaultItem = {
  id: string
  title: string
  kind: Kind
  note: string
  createdAt: number
}

export type AppState = {
  items: VaultItem[]
}

export const KINDS: Kind[] = ['paper', 'key', 'account', 'other']

export function uid(): string {
  return crypto.randomUUID()
}

export function emptyState(): AppState {
  return { items: [] }
}

export function isNonempty(state: AppState): boolean {
  return state.items.length > 0
}

export function isKind(value: unknown): value is Kind {
  return value === 'paper' || value === 'key' || value === 'account' || value === 'other'
}
