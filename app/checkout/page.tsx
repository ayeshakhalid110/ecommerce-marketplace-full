'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { useCart } from '@/store/cart'
import { formatPrice } from '@/lib/utils'
import { ShieldCheck } from 'lucide-react'

export default function CheckoutPage() {
  const { data: session, status } = useSession()
  const { lines, total } = useCart()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login?callbackUrl=/checkout')
    }
  }, [status, router])

  if (!mounted || status === 'loading') return null

  if (lines.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl text-ink mb-4">Nothing to check out</h1>
        <p className="text-ink/60">Add a product to your cart first.</p>
      </div>
    )
  }

  async function handleStripeCheckout() {
    setSubmitting(true)
    setError('')
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Something went wrong starting checkout.')
        setSubmitting(false)
        return
      }
      // Redirect to Stripe's hosted Checkout page. The cart is cleared on the
      // success page once we confirm via the order status, not here — this
      // avoids clearing the cart if the user abandons payment on Stripe.
      window.location.href = data.url
    } catch {
      setError('Could not reach the server. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-2xl">
      <h1 className="font-display text-3xl mb-8 text-ink">Checkout</h1>

      <div className="rounded-sm border border-stone-200 bg-white p-6 mb-6">
        <h2 className="font-semibold mb-4 text-ink">Order summary</h2>
        <ul className="space-y-2 mb-4">
          {lines.map((l) => (
            <li key={l.productId} className="flex justify-between text-sm text-ink/70">
              <span>{l.name} × {l.quantity}</span>
              <span>{formatPrice(l.price * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between font-semibold text-lg border-t border-stone-200 pt-4 text-ink">
          <span>Total</span>
          <span>{formatPrice(total())}</span>
        </div>
      </div>

      <div className="rounded-sm border border-stone-200 bg-white p-6 mb-6 flex gap-3">
        <ShieldCheck className="shrink-0 text-forest-500" size={20} />
        <p className="text-sm text-ink/60">
          You'll be redirected to Stripe's secure checkout to enter payment details.
          Marketstead never sees or stores your card information.
        </p>
      </div>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      <button
        onClick={handleStripeCheckout}
        disabled={submitting}
        className="w-full rounded-sm bg-forest-500 px-6 py-3 font-medium text-white hover:bg-forest-600 transition-colors disabled:opacity-60"
      >
        {submitting ? 'Redirecting to Stripe…' : `Pay with Stripe — ${formatPrice(total())}`}
      </button>
    </div>
  )
}
