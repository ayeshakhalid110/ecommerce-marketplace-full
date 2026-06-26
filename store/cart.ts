'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartLine {
  productId: string
  name: string
  price: number
  image: string | null
  vendorName: string
  inventory: number
  quantity: number
}

interface CartState {
  lines: CartLine[]
  addItem: (line: Omit<CartLine, 'quantity'>, qty?: number) => void
  removeItem: (productId: string) => void
  setQuantity: (productId: string, qty: number) => void
  clear: () => void
  total: () => number
  count: () => number
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      addItem: (line, qty = 1) => {
        const lines = [...get().lines]
        const existing = lines.find((l) => l.productId === line.productId)
        if (existing) {
          existing.quantity = Math.min(existing.quantity + qty, line.inventory)
        } else {
          lines.push({ ...line, quantity: Math.min(qty, line.inventory) })
        }
        set({ lines })
      },
      removeItem: (productId) => {
        set({ lines: get().lines.filter((l) => l.productId !== productId) })
      },
      setQuantity: (productId, qty) => {
        const lines = get().lines.map((l) =>
          l.productId === productId ? { ...l, quantity: Math.max(1, Math.min(qty, l.inventory)) } : l
        )
        set({ lines })
      },
      clear: () => set({ lines: [] }),
      total: () => get().lines.reduce((sum, l) => sum + l.price * l.quantity, 0),
      count: () => get().lines.reduce((sum, l) => sum + l.quantity, 0),
    }),
    { name: 'marketplace-cart' }
  )
)
