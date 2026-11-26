import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react'
import { ITEMS_BY_ID, type MenuItem } from '../data/menu'

const STORAGE_KEY = 'shrimps.cart.v1'
const MAX_QTY = 99

type Quantities = Record<string, number>
type Action =
  | { type: 'add'; id: string }
  | { type: 'set'; id: string; qty: number }
  | { type: 'remove'; id: string }
  | { type: 'clear' }

function reducer(state: Quantities, action: Action): Quantities {
  switch (action.type) {
    case 'add':
      return { ...state, [action.id]: Math.min((state[action.id] ?? 0) + 1, MAX_QTY) }
    case 'set': {
      if (action.qty <= 0) {
        const { [action.id]: _removed, ...rest } = state
        return rest
      }
      return { ...state, [action.id]: Math.min(action.qty, MAX_QTY) }
    }
    case 'remove': {
      const { [action.id]: _removed, ...rest } = state
      return rest
    }
    case 'clear':
      return {}
  }
}

/** Restore a saved cart, dropping anything no longer on the menu. */
function load(): Quantities {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return {}
    const clean: Quantities = {}
    for (const [id, qty] of Object.entries(parsed as Record<string, unknown>)) {
      if (ITEMS_BY_ID.has(id) && typeof qty === 'number' && Number.isInteger(qty) && qty > 0) {
        clean[id] = Math.min(qty, MAX_QTY)
      }
    }
    return clean
  } catch {
    return {}
  }
}

export interface CartLine {
  item: MenuItem
  qty: number
}

interface CartValue {
  quantities: Quantities
  lines: CartLine[]
  count: number
  subtotal: number
  add: (id: string) => void
  setQty: (id: string, qty: number) => void
  remove: (id: string) => void
  clear: () => void
  isOpen: boolean
  open: () => void
  close: () => void
}

const CartContext = createContext<CartValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [quantities, dispatch] = useReducer(reducer, undefined, load)
  const [isOpen, setOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(quantities))
    } catch {
      /* storage unavailable — cart still works for this session */
    }
  }, [quantities])

  const add = useCallback((id: string) => dispatch({ type: 'add', id }), [])
  const setQty = useCallback((id: string, qty: number) => dispatch({ type: 'set', id, qty }), [])
  const remove = useCallback((id: string) => dispatch({ type: 'remove', id }), [])
  const clear = useCallback(() => dispatch({ type: 'clear' }), [])
  const open = useCallback(() => setOpen(true), [])
  const close = useCallback(() => setOpen(false), [])

  const value = useMemo<CartValue>(() => {
    const lines: CartLine[] = []
    for (const [id, qty] of Object.entries(quantities)) {
      const item = ITEMS_BY_ID.get(id)
      if (item) lines.push({ item, qty })
    }
    const count = lines.reduce((n, l) => n + l.qty, 0)
    const subtotal = lines.reduce((s, l) => s + l.qty * l.item.price, 0)
    return { quantities, lines, count, subtotal, add, setQty, remove, clear, isOpen, open, close }
  }, [quantities, isOpen, add, setQty, remove, clear, open, close])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
