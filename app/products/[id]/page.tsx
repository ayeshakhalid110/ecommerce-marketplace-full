import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { formatPrice, allImages } from '@/lib/utils'
import AddToCartButton from '@/components/AddToCartButton'
import ProductCard from '@/components/ProductCard'

export default async function ProductDetailPage({ params }: { params: { id: string } }) {
  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: { vendor: { select: { id: true, storeName: true, description: true } } },
  })

  if (!product || !product.isActive) notFound()

  const images = allImages(product.images)

  const related = await prisma.product.findMany({
    where: { category: product.category, isActive: true, id: { not: product.id } },
    include: { vendor: { select: { storeName: true } } },
    take: 4,
  })

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="relative h-96 md:h-[480px] rounded-sm overflow-hidden bg-stone-100">
          {images[0] ? (
            <Image src={images[0]} alt={product.name} fill className="object-cover" priority />
          ) : (
            <div className="flex h-full items-center justify-center text-ink/30">No image</div>
          )}
        </div>

        <div>
          <div className="text-xs uppercase tracking-wide text-forest-500 mb-2">{product.category}</div>
          <h1 className="font-display text-3xl md:text-4xl mb-3 text-ink">{product.name}</h1>
          <p className="text-ink/60 mb-1">
            Sold by <span className="font-medium text-ink">{product.vendor.storeName}</span>
          </p>
          <div className="font-display text-3xl text-ink my-6">{formatPrice(product.price)}</div>
          <p className="text-ink/70 leading-relaxed mb-8">{product.description}</p>

          <AddToCartButton product={product as any} />

          <p className="mt-4 text-sm text-ink/50">
            {product.inventory > 0 ? `${product.inventory} in stock` : 'Currently out of stock'}
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-20">
          <h2 className="font-display text-2xl mb-6 text-ink">More from this category</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p as any} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
