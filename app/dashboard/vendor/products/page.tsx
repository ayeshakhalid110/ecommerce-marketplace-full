'use client'

import { useEffect, useState } from 'react'
import { formatPrice, firstImage } from '@/lib/utils'
import { Pencil, Trash2, Plus, X } from 'lucide-react'
import Image from 'next/image'

interface Product {
  id: string
  name: string
  description: string | null
  price: number
  inventory: number
  images: string
  category: string
  isActive: boolean
}

const emptyForm = { name: '', description: '', price: '', inventory: '', images: '', category: '' }

export default function VendorProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    const res = await fetch('/api/vendors/me')
    const data = await res.json()
    setProducts(data.products || [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  function startAdd() {
    setForm(emptyForm)
    setEditingId(null)
    setShowForm(true)
  }

  function startEdit(p: Product) {
    setForm({
      name: p.name,
      description: p.description || '',
      price: String(p.price),
      inventory: String(p.inventory),
      images: p.images,
      category: p.category,
    })
    setEditingId(p.id)
    setShowForm(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const url = editingId ? `/api/products/${editingId}` : '/api/products'
    const method = editingId ? 'PUT' : 'POST'
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (!res.ok) {
      const data = await res.json()
      setError(data.error || 'Something went wrong.')
      return
    }
    setShowForm(false)
    load()
  }

  async function handleDelete(id: string) {
    if (!confirm('Remove this product from your store?')) return
    await fetch(`/api/products/${id}`, { method: 'DELETE' })
    load()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl text-ink">Products</h1>
        <button
          onClick={startAdd}
          className="flex items-center gap-2 rounded-sm bg-forest-500 px-4 py-2 text-sm font-medium text-white hover:bg-forest-600 transition-colors"
        >
          <Plus size={16} /> Add product
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 rounded-sm border border-stone-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-ink">{editingId ? 'Edit product' : 'New product'}</h2>
            <button type="button" onClick={() => setShowForm(false)}><X size={18} /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required placeholder="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-sm border border-stone-200 px-4 py-2" />
            <input required placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-sm border border-stone-200 px-4 py-2" />
            <input required type="number" step="0.01" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="rounded-sm border border-stone-200 px-4 py-2" />
            <input required type="number" placeholder="Inventory" value={form.inventory} onChange={(e) => setForm({ ...form, inventory: e.target.value })} className="rounded-sm border border-stone-200 px-4 py-2" />
            <input placeholder="Image URL" value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} className="sm:col-span-2 rounded-sm border border-stone-200 px-4 py-2" />
            <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-2 rounded-sm border border-stone-200 px-4 py-2" rows={3} />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button type="submit" className="rounded-sm bg-forest-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-forest-600 transition-colors">
            {editingId ? 'Save changes' : 'Create product'}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-ink/60">Loading…</p>
      ) : products.length === 0 ? (
        <p className="text-ink/60">You haven't added any products yet.</p>
      ) : (
        <div className="space-y-3">
          {products.map((p) => (
            <div key={p.id} className="flex items-center gap-4 rounded-sm border border-stone-200 bg-white p-4">
              <div className="relative h-16 w-16 shrink-0 rounded-sm overflow-hidden bg-stone-100">
                {firstImage(p.images) && <Image src={firstImage(p.images)!} alt={p.name} fill className="object-cover" />}
              </div>
              <div className="flex-1">
                <div className="font-medium text-ink">{p.name} {!p.isActive && <span className="text-xs text-red-500">(removed)</span>}</div>
                <div className="text-sm text-ink/50">{p.category} · {p.inventory} in stock</div>
              </div>
              <div className="font-semibold text-ink">{formatPrice(p.price)}</div>
              <button onClick={() => startEdit(p)} className="text-ink/50 hover:text-forest-500"><Pencil size={16} /></button>
              <button onClick={() => handleDelete(p.id)} className="text-ink/50 hover:text-red-600"><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
