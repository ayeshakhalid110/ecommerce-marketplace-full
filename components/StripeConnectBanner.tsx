'use client'

import { useState } from 'react'
import { CreditCard, CheckCircle2, AlertCircle } from 'lucide-react'

export default function StripeConnectBanner({
  stripeOnboardingComplete,
}: {
  stripeOnboardingComplete: boolean
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleConnect() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/vendors/connect', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Could not start Stripe onboarding.')
        setLoading(false)
        return
      }
      window.location.href = data.url
    } catch {
      setError('Could not reach the server.')
      setLoading(false)
    }
  }

  if (stripeOnboardingComplete) {
    return (
      <div className="flex items-center gap-2 rounded-sm border border-forest-100 bg-forest-50 px-4 py-3 text-sm text-forest-600">
        <CheckCircle2 size={16} />
        Stripe payouts connected — you'll receive transfers automatically when orders are paid.
      </div>
    )
  }

  return (
    <div className="rounded-sm border border-amber-300 bg-amber-50 p-4">
      <div className="flex items-start gap-3">
        <AlertCircle className="shrink-0 text-amber-600 mt-0.5" size={18} />
        <div className="flex-1">
          <p className="font-medium text-ink mb-1">Connect Stripe to get paid</p>
          <p className="text-sm text-ink/60 mb-3">
            You need to connect a Stripe account before you can receive payouts from sales.
            Until then, your share of any sales is held and recorded as "awaiting connect."
          </p>
          <button
            onClick={handleConnect}
            disabled={loading}
            className="flex items-center gap-2 rounded-sm bg-forest-500 px-4 py-2 text-sm font-medium text-white hover:bg-forest-600 transition-colors disabled:opacity-60"
          >
            <CreditCard size={16} />
            {loading ? 'Starting Stripe onboarding…' : 'Connect with Stripe'}
          </button>
          {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
        </div>
      </div>
    </div>
  )
}
