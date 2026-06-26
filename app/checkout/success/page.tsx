'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useCart } from '@/store/cart'
import { CheckCircle2, Loader2 } from 'lucide-react'

export default function CheckoutSuccessPage({ searchParams }: { searchParams: { orderId?: string } }) {
  const { clear } = useCart()
  const [status, setStatus] = useState<'checking' | 'paid' | 'pending'>('checking')
  const orderId = searchParams.orderId

  useEffect(() => {
    if (!orderId) return
    let attempts = 0
    const interval = setInterval(async () => {
      attempts++
      try {
        const res = await fetch(`/api/orders/${orderId}`)
        const order = await res.json()
        if (order.status === 'PAID') {
          setStatus('paid')
          clear()
          clearInterval(interval)
        } else if (attempts >= 10) {
          // Webhook may take a few seconds in local dev (Stripe CLI forwarding).
          setStatus('pending')
          clearInterval(interval)
        }
      } catch {
        // keep retrying
      }
    }, 1500)
    return () => clearInterval(interval)
  }, [orderId, clear])

  return (
    <div className="container mx-auto px-4 py-24 text-center max-w-lg">
      {status === 'checking' && (
        <>
          <Loader2 className="mx-auto mb-6 animate-spin text-forest-500" size={48} />
          <h1 className="font-display text-3xl mb-3 text-ink">Confirming your payment…</h1>
          <p className="text-ink/60">This usually only takes a few seconds.</p>
        </>
      )}
      {status === 'paid' && (
        <>
          <CheckCircle2 className="mx-auto mb-6 text-forest-500" size={56} />
          <h1 className="font-display text-3xl mb-3 text-ink">Order placed!</h1>
          <p className="text-ink/60 mb-2">Thanks for your order. Payment was confirmed by Stripe.</p>
          <p className="font-mono text-sm text-ink/80 mb-8">{orderId}</p>
        </>
      )}
      {status === 'pending' && (
        <>
          <CheckCircle2 className="mx-auto mb-6 text-amber-500" size={56} />
          <h1 className="font-display text-3xl mb-3 text-ink">Payment received by Stripe</h1>
          <p className="text-ink/60 mb-2">
            We're still waiting on the confirmation webhook. If you're testing locally, make
            sure <code className="text-sm">stripe listen --forward-to localhost:3000/api/webhooks/stripe</code> is running.
          </p>
          <p className="font-mono text-sm text-ink/80 mb-8">{orderId}</p>
        </>
      )}
      <Link href="/products" className="rounded-sm bg-forest-500 px-6 py-3 font-medium text-white hover:bg-forest-600 transition-colors">
        Continue shopping
      </Link>
    </div>
  )
}
