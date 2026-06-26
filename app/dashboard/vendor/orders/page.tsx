'use client'

import { useEffect, useState } from 'react'
import { formatPrice } from '@/lib/utils'
import { format } from 'date-fns'

interface OrderItem {
  id: string
  quantity: number
  price: number
  product: { name: string }
}
interface Order {
  id: string
  status: string
  createdAt: string
  user: { name: string | null; email: string }
  items: OrderItem[]
}

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/vendors/me/orders')
      .then((res) => res.json())
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-ink/60">Loading…</p>

  return (
    <div>
      <h1 className="font-display text-3xl mb-6 text-ink">Orders</h1>
      {orders.length === 0 ? (
        <p className="text-ink/60">No orders yet.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="rounded-sm border border-stone-200 bg-white p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="font-mono text-xs text-ink/50">#{o.id.slice(-8)}</span>{' '}
                  <span className="text-sm text-ink/70">{o.user.name || o.user.email}</span>
                </div>
                <span className="rounded-sm bg-forest-50 px-2 py-1 text-xs font-medium text-forest-600">{o.status}</span>
              </div>
              <p className="text-xs text-ink/40 mb-3">{format(new Date(o.createdAt), 'MMM d, yyyy p')}</p>
              <ul className="text-sm text-ink/70 space-y-1">
                {o.items.map((it) => (
                  <li key={it.id} className="flex justify-between">
                    <span>{it.product.name} × {it.quantity}</span>
                    <span>{formatPrice(it.price * it.quantity)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
