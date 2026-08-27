import type { AppState, VaultItem } from './types'

function item(
  id: string,
  title: string,
  kind: VaultItem['kind'],
  note: string,
  createdAt: number,
): VaultItem {
  return { id, title, kind, note, createdAt }
}

export function sampleState(now = Date.now()): AppState {
  const hour = 60 * 60 * 1000
  return {
    items: [
      item('lv-lease', 'Lease folder', 'paper', 'top drawer, blue tab', now - 3 * hour),
      item('lv-key', 'Spare house key', 'key', 'neighbor tin', now - 2 * hour),
      item(
        'lv-login',
        'Credit union login hint',
        'account',
        'hint only, not the password',
        now - hour,
      ),
    ],
  }
}
