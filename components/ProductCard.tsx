import Link from 'next/link'
import Image from 'next/image'
import { formatPrice, firstImage } from '@/lib/utils'

interface ProductCardProps {
  product: {
    id: string
    name: string
    description: string | null
    price: number
    images: string
    category: string
    inventory: number
    vendor: { storeName: string }
  }
}

export default function ProductCard({ product }: ProductCardProps) {
  const image = firstImage(product.images)

  return (
    <Link href={`/products/${product.id}`} className="group block">
      <div className="overflow-hidden rounded-sm border border-stone-200 bg-white transition-shadow hover:shadow-lg">
        <div className="relative h-56 bg-stone-100">
          {image ? (
            <Image
              src={image}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-ink/30 text-sm">No image</div>
          )}

          {product.inventory === 0 ? (
            <span className="absolute top-2 right-2 rounded-sm bg-ink/80 px-2 py-1 text-xs font-medium text-white">
              Out of stock
            </span>
          ) : product.inventory < 10 ? (
            <span className="absolute top-2 right-2 rounded-sm bg-amber-500 px-2 py-1 text-xs font-medium text-white">
              Only {product.inventory} left
            </span>
          ) : null}
        </div>
        <div className="p-4">
          <div className="text-xs uppercase tracking-wide text-forest-500 mb-1">{product.category}</div>
          <h3 className="font-display text-lg leading-snug mb-1 line-clamp-1 text-ink">{product.name}</h3>
          <p className="text-sm text-ink/60 mb-3 line-clamp-2">{product.description}</p>
          <div className="flex items-center justify-between">
            <span className="font-semibold text-ink">{formatPrice(product.price)}</span>
            <span className="text-xs text-ink/50">{product.vendor.storeName}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
