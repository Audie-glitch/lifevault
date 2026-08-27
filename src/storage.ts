import { sampleState } from './sample'
import { emptyState, isKind, type AppState, type VaultItem } from './types'

export const STORAGE_KEY = 'lifevault-v1'

function isString(value: unknown): value is string {
  return typeof value === 'string'
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function asItem(value: unknown): VaultItem | null {
  if (!value || typeof value !== 'object') return null
  const row = value as Partial<VaultItem>
  if (!isString(row.id) || !isString(row.title)) return null
  const title = row.title.trim()
  if (!title) return null
  const kind = isKind(row.kind) ? row.kind : 'other'
  const note = isString(row.note) ? row.note.trim() : ''
  const createdAt = isNumber(row.createdAt) ? row.createdAt : Date.now()
  return { id: row.id, title, kind, note, createdAt }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return sampleState()
    const parsed = JSON.parse(raw) as Partial<AppState>
    if (!parsed || typeof parsed !== 'object') return sampleState()
    const items = Array.isArray(parsed.items)
      ? parsed.items.map(asItem).filter((row): row is VaultItem => row !== null)
      : []
    return { items }
  } catch {
    return emptyState()
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: state.items }))
}
