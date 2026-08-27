import { emptyState, uid, type AppState, type Kind, type VaultItem } from './types'

export type Counts = { items: number; kinds: number }

export function countsOf(items: VaultItem[]): Counts {
  const kinds = new Set<Kind>()
  for (const item of items) kinds.add(item.kind)
  return { items: items.length, kinds: kinds.size }
}

export function headerTotals(counts: Counts): string {
  const itemWord = counts.items === 1 ? 'item' : 'items'
  const kindWord = counts.kinds === 1 ? 'kind' : 'kinds'
  return `${counts.items} ${itemWord} · ${counts.kinds} ${kindWord}`
}

export function makeItem(title: string, kind: Kind, note = ''): VaultItem | null {
  const trimmed = title.trim()
  if (!trimmed) return null
  return {
    id: uid(),
    title: trimmed,
    kind,
    note: note.trim(),
    createdAt: Date.now(),
  }
}

export function addItem(state: AppState, item: VaultItem): AppState {
  return { items: [item, ...state.items] }
}

export function dropItem(state: AppState, id: string): AppState {
  return { items: state.items.filter((item) => item.id !== id) }
}

export { emptyState }
