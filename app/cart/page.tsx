'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useCart } from '@/store/cart'
import { formatPrice } from '@/lib/utils'
import { Trash2 } from 'lucide-react'

export default function CartPage() {
  const { lines, removeItem, setQuantity, total } = useCart()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  if (!mounted) return null

  if (lines.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl mb-4 text-ink">Your cart is empty</h1>
        <p className="text-ink/60 mb-8">Find something you like and add it here.</p>
        <Link href="/products" className="rounded-sm bg-forest-500 px-6 py-3 font-medium text-white hover:bg-forest-600 transition-colors">
          Browse products
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="font-display text-3xl mb-8 text-ink">Your cart</h1>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_320px] gap-10">
        <div className="space-y-4">
          {lines.map((line) => (
            <div key={line.productId} className="flex gap-4 rounded-sm border border-stone-200 bg-white p-4">
              <div className="relative h-24 w-24 shrink-0 rounded-sm overflow-hidden bg-stone-100">
                {line.image && <Image src={line.image} alt={line.name} fill className="object-cover" />}
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-ink">{line.name}</h3>
                <p className="text-xs text-ink/50 mb-2">{line.vendorName}</p>
                <div className="flex items-center gap-3">
                  <select
                    value={line.quantity}
                    onChange={(e) => setQuantity(line.productId, Number(e.target.value))}
                    className="rounded-sm border border-stone-200 px-2 py-1 text-sm"
                  >
                    {Array.from({ length: Math.min(line.inventory, 10) }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => removeItem(line.productId)}
                    className="flex items-center gap-1 text-sm text-ink/50 hover:text-red-600"
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
              <div className="font-semibold text-ink">{formatPrice(line.price * line.quantity)}</div>
            </div>
          ))}
        </div>

        <div className="h-fit rounded-sm border border-stone-200 bg-white p-6">
          <h2 className="font-display text-xl mb-4 text-ink">Order summary</h2>
          <div className="flex justify-between mb-2 text-ink/70">
            <span>Subtotal</span>
            <span>{formatPrice(total())}</span>
          </div>
          <div className="flex justify-between mb-4 text-ink/70">
            <span>Shipping</span>
            <span>Free</span>
          </div>
          <div className="flex justify-between font-semibold text-lg border-t border-stone-200 pt-4 mb-6 text-ink">
            <span>Total</span>
            <span>{formatPrice(total())}</span>
          </div>
          <Link
            href="/checkout"
            className="block w-full rounded-sm bg-forest-500 px-6 py-3 text-center font-medium text-white hover:bg-forest-600 transition-colors"
          >
            Checkout
          </Link>
        </div>
      </div>
    </div>
  )
}
