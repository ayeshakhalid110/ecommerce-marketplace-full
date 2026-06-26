'use client'

import { useState } from 'react'
import { useCart } from '@/store/cart'
import { firstImage } from '@/lib/utils'
import { Check, ShoppingBag } from 'lucide-react'

interface Props {
  product: {
    id: string
    name: string
    price: number
    images: string
    inventory: number
    vendor: { storeName: string }
  }
}

export default function AddToCartButton({ product }: Props) {
  const addItem = useCart((s) => s.addItem)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  function handleAdd() {
    addItem(
      {
        productId: product.id,
        name: product.name,
        price: product.price,
        image: firstImage(product.images),
        vendorName: product.vendor.storeName,
        inventory: product.inventory,
      },
      qty
    )
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  if (product.inventory === 0) {
    return (
      <button disabled className="w-full rounded-sm bg-stone-200 px-6 py-3 font-medium text-ink/40 cursor-not-allowed">
        Out of stock
      </button>
    )
  }

  return (
    <div className="flex items-center gap-3">
      <select
        value={qty}
        onChange={(e) => setQty(Number(e.target.value))}
        className="rounded-sm border border-stone-200 px-3 py-3 text-ink"
      >
        {Array.from({ length: Math.min(product.inventory, 10) }, (_, i) => i + 1).map((n) => (
          <option key={n} value={n}>{n}</option>
        ))}
      </select>
      <button
        onClick={handleAdd}
        className="flex flex-1 items-center justify-center gap-2 rounded-sm bg-forest-500 px-6 py-3 font-medium text-white hover:bg-forest-600 transition-colors"
      >
        {added ? <Check size={18} /> : <ShoppingBag size={18} />}
        {added ? 'Added to cart' : 'Add to cart'}
      </button>
    </div>
  )
}
