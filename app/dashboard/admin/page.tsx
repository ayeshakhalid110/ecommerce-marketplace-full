'use client'

import { useEffect, useState } from 'react'
import { formatPrice } from '@/lib/utils'

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/stats')
      .then((res) => res.json())
      .then(setData)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-ink/60">Loading…</p>
  if (!data || data.error) return <p className="text-ink/60">Unable to load admin data.</p>

  const { summary, recentOrders, vendors } = data

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl text-ink">Admin overview</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="rounded-sm border border-stone-200 bg-white p-6">
          <div className="text-sm text-ink/50 mb-1">Users</div>
          <div className="text-2xl font-semibold text-ink">{summary.userCount}</div>
        </div>
        <div className="rounded-sm border border-stone-200 bg-white p-6">
          <div className="text-sm text-ink/50 mb-1">Vendors</div>
          <div className="text-2xl font-semibold text-ink">{summary.vendorCount}</div>
        </div>
        <div className="rounded-sm border border-stone-200 bg-white p-6">
          <div className="text-sm text-ink/50 mb-1">Active products</div>
          <div className="text-2xl font-semibold text-ink">{summary.productCount}</div>
        </div>
        <div className="rounded-sm border border-stone-200 bg-white p-6">
          <div className="text-sm text-ink/50 mb-1">Total revenue</div>
          <div className="text-2xl font-semibold text-ink">{formatPrice(summary.totalRevenue)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-sm border border-stone-200 bg-white p-6">
          <h2 className="font-semibold mb-4 text-ink">Vendors</h2>
          <ul className="space-y-2 text-sm">
            {vendors.map((v: any) => (
              <li key={v.id} className="flex justify-between border-b border-stone-100 pb-2">
                <span className="text-ink/80">{v.storeName}</span>
                <span className="text-ink/50">{v._count.products} products</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-sm border border-stone-200 bg-white p-6">
          <h2 className="font-semibold mb-4 text-ink">Recent orders</h2>
          <ul className="space-y-2 text-sm">
            {recentOrders.map((o: any) => (
              <li key={o.id} className="flex justify-between border-b border-stone-100 pb-2">
                <span className="text-ink/80">{o.user?.email}</span>
                <span className="font-medium text-ink">{formatPrice(o.totalAmount)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
