'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage() {
  const router = useRouter()
  const params = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })
    setLoading(false)
    if (res?.error) {
      setError('Invalid email or password.')
      return
    }
    router.push(params.get('callbackUrl') || '/')
    router.refresh()
  }

  return (
    <div className="container mx-auto px-4 py-20 max-w-md">
      <h1 className="font-display text-3xl mb-2 text-ink">Sign in</h1>
      <p className="text-ink/60 mb-8">
        New here? <Link href="/register" className="text-forest-500 hover:underline">Create an account</Link>
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          required
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-sm border border-stone-200 px-4 py-3"
        />
        <input
          required
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-sm border border-stone-200 px-4 py-3"
        />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-sm bg-forest-500 px-6 py-3 font-medium text-white hover:bg-forest-600 transition-colors disabled:opacity-60"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <div className="mt-8 rounded-sm border border-stone-200 bg-stone-100 p-4 text-xs text-ink/60">
        <p className="font-medium mb-1 text-ink">Demo accounts (password: password123)</p>
        <p>admin@marketplace.com · vendor1@marketplace.com · customer@marketplace.com</p>
      </div>
    </div>
  )
}
