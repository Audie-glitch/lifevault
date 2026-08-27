import { useEffect, useMemo, useRef, useState } from 'react'
import { addItem, countsOf, dropItem, headerTotals, makeItem } from './engine'
import { sampleState } from './sample'
import { STORAGE_KEY, loadState, saveState } from './storage'
import { KINDS, emptyState, isNonempty, type Kind } from './types'
import './App.css'

type Pending = { kind: 'none' } | { kind: 'clear' } | { kind: 'remove'; id: string }

type Notice = { text: string; tone: 'warn' | 'ok' } | null

function Mark() {
  return (
    <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#13241c" />
      <path d="M5.6 13.2 16 6.4l10.4 6.8v1.15H5.6z" fill="#2a4a38" />
      <path
        d="M6.4 13.6 16 7.35 25.6 13.6"
        stroke="#d4b06a"
        strokeWidth="1.35"
        strokeLinejoin="round"
        fill="none"
      />
      <rect x="7.2" y="14.15" width="17.6" height="12.1" rx="1.6" fill="#1e3528" stroke="#d4b06a" strokeWidth="1.15" />
      <rect x="11.1" y="17.05" width="9.8" height="7.35" rx="1.15" fill="#243f30" stroke="#c9a45c" strokeWidth="0.95" />
      <circle cx="16" cy="20.15" r="1.35" fill="#d4b06a" />
      <path d="M16 21.45v1.7" stroke="#d4b06a" strokeWidth="1.1" strokeLinecap="round" />
      <rect x="14.55" y="11.15" width="2.9" height="2.15" rx="0.45" fill="#d4b06a" />
    </svg>
  )
}

export default function App() {
  const [state, setState] = useState(loadState)
  const [pending, setPending] = useState<Pending>({ kind: 'none' })
  const [notice, setNotice] = useState<Notice>(null)
  const [title, setTitle] = useState('')
  const [kind, setKind] = useState<Kind>('paper')
  const [note, setNote] = useState('')
  const pendingRef = useRef<Pending>({ kind: 'none' })
  const counts = useMemo(() => countsOf(state.items), [state.items])

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    if (pending.kind === 'none') return
    const timer = window.setTimeout(() => {
      pendingRef.current = { kind: 'none' }
      setPending({ kind: 'none' })
    }, 20000)
    return () => window.clearTimeout(timer)
  }, [pending])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 5000)
    return () => window.clearTimeout(timer)
  }, [notice])

  function flash(text: string, tone: 'warn' | 'ok' = 'warn') {
    setNotice({ text, tone })
  }

  function resetPending() {
    pendingRef.current = { kind: 'none' }
    setPending({ kind: 'none' })
  }

  function loadSample() {
    setState(sampleState())
    setTitle('')
    setKind('paper')
    setNote('')
    resetPending()
    flash('Sample vault loaded. 3 items · 3 kinds.', 'ok')
  }

  function requestClear() {
    if (!isNonempty(state)) return
    pendingRef.current = { kind: 'clear' }
    setPending({ kind: 'clear' })
    flash('Click Empty vault to clear.')
  }

  function confirmClear(event?: { preventDefault?: () => void }) {
    event?.preventDefault?.()
    setState(emptyState())
    setTitle('')
    setKind('paper')
    setNote('')
    pendingRef.current = { kind: 'none' }
    setPending({ kind: 'none' })
    flash('Vault emptied.', 'ok')
  }

  function requestRemove(id: string) {
    if (pendingRef.current.kind === 'remove' && pendingRef.current.id === id) {
      setState((prev) => dropItem(prev, id))
      resetPending()
      return
    }
    pendingRef.current = { kind: 'remove', id }
    setPending({ kind: 'remove', id })
  }

  function submitItem() {
    const lines = title
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
    if (lines.length === 0) {
      flash('Type or paste an item name first.')
      return
    }
    let next = state
    const added: string[] = []
    for (const [index, line] of lines.entries()) {
      const item = makeItem(line, kind, index === 0 ? note : '')
      if (!item) continue
      next = addItem(next, item)
      added.push(item.title)
    }
    if (added.length === 0) {
      flash('Type or paste an item name first.')
      return
    }
    setState(next)
    setTitle('')
    setNote('')
    flash(added.length === 1 ? `${added[0]} is in the vault.` : `${added.length} items added.`, 'ok')
  }

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <Mark />
          <div>
            <h1>LifeVault</h1>
            <p className="tag">Yours, on this machine.</p>
          </div>
        </div>
        <div className="tools">
          <button type="button" className="ghost" data-testid="sample" onClick={loadSample}>
            Sample
          </button>
          <button
            type="button"
            className="ghost danger"
            data-testid="clear"
            disabled={!isNonempty(state)}
            onClick={requestClear}
          >
            Clear
          </button>
        </div>
      </header>

      <p className="blurb">
        Papers, keys, account hints, and the notes that live with them. Stays on this machine under{' '}
        {STORAGE_KEY}. Not a warranty calendar. Not a hobby log. Not a maintenance cycle.
      </p>

      {pending.kind === 'clear' ? (
        <button
          type="button"
          className="empty-bar"
          data-testid="empty-vault"
          onMouseDown={confirmClear}
          onPointerDown={confirmClear}
          onClick={confirmClear}
        >
          Empty vault
        </button>
      ) : notice ? (
        <div className={`notice ${notice.tone}`}>{notice.text}</div>
      ) : null}

      {pending.kind === 'clear' && notice ? (
        <button
          type="button"
          className={`notice ${notice.tone}`}
          data-testid="empty-vault-hint"
          onMouseDown={confirmClear}
          onPointerDown={confirmClear}
          onClick={confirmClear}
        >
          {notice.text}
        </button>
      ) : null}

      <ul className="counts" aria-label={headerTotals(counts)} data-testid="counts">
        <li className="items">
          <strong data-testid="count-items">{counts.items}</strong>{' '}
          {counts.items === 1 ? 'item' : 'items'}
        </li>
        <li className="kinds">
          <strong data-testid="count-kinds">{counts.kinds}</strong>{' '}
          {counts.kinds === 1 ? 'kind' : 'kinds'}
        </li>
      </ul>

      <section className="composer">
        <p className="kicker">Add to the vault</p>
        <p className="hint tight">
          Type or paste an item name. Pick a kind. Note is optional — keep it a hint, never a real
          bank number.
        </p>
        <form
          className="gate-form"
          onSubmit={(event) => {
            event.preventDefault()
            submitItem()
          }}
        >
          <label>
            Item
            <textarea
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Lease folder"
              rows={2}
              data-testid="title"
            />
          </label>
          <div>
            <p className="kicker">Kind</p>
            <div className="chips" role="group" aria-label="Kind">
              {KINDS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`chip ${option}${kind === option ? ' on' : ''}`}
                  data-testid={`kind-${option}`}
                  onClick={() => setKind(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
          <label>
            Note
            <input
              type="text"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="top drawer, blue tab"
              data-testid="note"
            />
          </label>
          <button type="submit" className="solid wide" disabled={!title.trim()}>
            Add item
          </button>
        </form>
      </section>

      <section className="section">
        <div className="section-head">
          <p className="kicker">On this machine</p>
          <p className="hint">Two-click remove.</p>
        </div>
        {state.items.length === 0 ? (
          <p className="empty">Nothing in the vault yet. Load the sample or add an item above.</p>
        ) : (
          <ul className="list" data-testid="list">
            {state.items.map((item) => {
              const armed = pending.kind === 'remove' && pending.id === item.id
              return (
                <li key={item.id}>
                  <div className="card" data-testid={`item-${item.id}`} data-kind={item.kind}>
                    <div>
                      <h2>{item.title}</h2>
                      <div className="meta">
                        <p className={`badge ${item.kind}`}>{item.kind}</p>
                        {item.note ? <p className="note">{item.note}</p> : null}
                      </div>
                    </div>
                    <div className="row-actions">
                      <button
                        type="button"
                        className={`tiny danger${armed ? ' warn' : ''}`}
                        data-testid={`remove-${item.id}`}
                        onClick={() => requestRemove(item.id)}
                      >
                        {armed ? 'Sure?' : 'Remove'}
                      </button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <p className="foot">Local only. No login, no cloud, no bank numbers. Yours, on this machine.</p>
    </div>
  )
}
