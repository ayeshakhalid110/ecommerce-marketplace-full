'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import Link from 'next/link'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'CUSTOMER', storeName: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error || 'Could not create account.')
      setLoading(false)
      return
    }
    await signIn('credentials', { email: form.email, password: form.password, redirect: false })
    router.push(form.role === 'VENDOR' ? '/dashboard/vendor' : '/')
    router.refresh()
  }

  return (
    <div className="container mx-auto px-4 py-20 max-w-md">
      <h1 className="font-display text-3xl mb-2 text-ink">Create an account</h1>
      <p className="text-ink/60 mb-8">
        Already have one? <Link href="/login" className="text-forest-500 hover:underline">Sign in</Link>
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          required
          placeholder="Full name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full rounded-sm border border-stone-200 px-4 py-3"
        />
        <input
          required
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full rounded-sm border border-stone-200 px-4 py-3"
        />
        <input
          required
          type="password"
          minLength={6}
          placeholder="Password (min. 6 characters)"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full rounded-sm border border-stone-200 px-4 py-3"
        />

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setForm({ ...form, role: 'CUSTOMER' })}
            className={`flex-1 rounded-sm border px-4 py-3 font-medium ${form.role === 'CUSTOMER' ? 'border-forest-500 bg-forest-50 text-forest-600' : 'border-stone-200 text-ink/60'}`}
          >
            Shop
          </button>
          <button
            type="button"
            onClick={() => setForm({ ...form, role: 'VENDOR' })}
            className={`flex-1 rounded-sm border px-4 py-3 font-medium ${form.role === 'VENDOR' ? 'border-forest-500 bg-forest-50 text-forest-600' : 'border-stone-200 text-ink/60'}`}
          >
            Sell
          </button>
        </div>

        {form.role === 'VENDOR' && (
          <input
            required
            placeholder="Store name"
            value={form.storeName}
            onChange={(e) => setForm({ ...form, storeName: e.target.value })}
            className="w-full rounded-sm border border-stone-200 px-4 py-3"
          />
        )}

        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-sm bg-forest-500 px-6 py-3 font-medium text-white hover:bg-forest-600 transition-colors disabled:opacity-60"
        >
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </div>
  )
}
