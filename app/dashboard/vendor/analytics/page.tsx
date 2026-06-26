'use client'

import { useState, useEffect } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts'
import { format } from 'date-fns'
import { formatPrice } from '@/lib/utils'

export default function VendorAnalytics() {
  const [analytics, setAnalytics] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('30')

  useEffect(() => {
    fetchAnalytics()
  }, [period])

  const fetchAnalytics = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/vendors/me/analytics?period=${period}`)
      const data = await res.json()
      setAnalytics(data)
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64 text-ink/60">Loading…</div>
  }

  if (!analytics || analytics.error) {
    return <div className="text-center py-12 text-ink/60">No analytics data available yet. Make a sale to see it here.</div>
  }

  const { summary, dailyAnalytics, recentOrders, topProducts } = analytics

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="font-display text-3xl text-ink">Analytics</h1>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="rounded-sm border border-stone-200 px-4 py-2 text-sm"
        >
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-sm border border-stone-200">
          <div className="text-ink/50 mb-2 text-sm">Total Revenue</div>
          <div className="text-3xl font-semibold text-forest-600">{formatPrice(summary.totalRevenue)}</div>
        </div>
        <div className="bg-white p-6 rounded-sm border border-stone-200">
          <div className="text-ink/50 mb-2 text-sm">Items Sold</div>
          <div className="text-3xl font-semibold text-ink">{summary.totalSales}</div>
        </div>
        <div className="bg-white p-6 rounded-sm border border-stone-200">
          <div className="text-ink/50 mb-2 text-sm">Orders</div>
          <div className="text-3xl font-semibold text-ink">{summary.totalOrders}</div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-sm border border-stone-200">
        <h2 className="font-semibold mb-4 text-ink">Revenue over time</h2>
        {dailyAnalytics.length === 0 ? (
          <p className="text-ink/50 text-sm">No revenue recorded in this period.</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={dailyAnalytics}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E6E0D4" />
              <XAxis dataKey="date" tickFormatter={(d) => format(new Date(d), 'MMM dd')} fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip
                labelFormatter={(d) => format(new Date(d), 'MMM dd, yyyy')}
                formatter={(value: any) => formatPrice(value)}
              />
              <Line type="monotone" dataKey="totalRevenue" stroke="#1F5247" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-sm border border-stone-200">
          <h2 className="font-semibold mb-4 text-ink">Top products</h2>
          {topProducts.length === 0 ? (
            <p className="text-ink/50 text-sm">No sales yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={topProducts.map((p: any) => ({ name: p.name, sold: p._count.orderItems }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E0D4" />
                <XAxis dataKey="name" fontSize={10} interval={0} angle={-15} textAnchor="end" height={60} />
                <YAxis fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="sold" fill="#E8A33D" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white p-6 rounded-sm border border-stone-200">
          <h2 className="font-semibold mb-4 text-ink">Recent orders</h2>
          {recentOrders.length === 0 ? (
            <p className="text-ink/50 text-sm">No orders yet.</p>
          ) : (
            <ul className="space-y-3 text-sm">
              {recentOrders.map((o: any) => (
                <li key={o.id} className="flex justify-between border-b border-stone-100 pb-2">
                  <span className="text-ink/70">{o.user?.name || o.user?.email}</span>
                  <span className="font-medium text-ink">
                    {formatPrice(o.items.reduce((s: number, it: any) => s + it.price * it.quantity, 0))}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
