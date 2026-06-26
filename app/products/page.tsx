import { prisma } from '@/lib/prisma'
import ProductCard from '@/components/ProductCard'
import Link from 'next/link'

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: { category?: string; minPrice?: string; maxPrice?: string }
}) {
  const { category, minPrice, maxPrice } = searchParams

  const where: any = { isActive: true }
  if (category) where.category = category
  if (minPrice || maxPrice) {
    where.price = {}
    if (minPrice) where.price.gte = parseFloat(minPrice)
    if (maxPrice) where.price.lte = parseFloat(maxPrice)
  }

  const products = await prisma.product.findMany({
    where,
    include: { vendor: { select: { storeName: true } } },
    orderBy: { createdAt: 'desc' },
  })

  const categoriesRaw = await prisma.product.findMany({
    select: { category: true },
    distinct: ['category'],
  })

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="font-display text-3xl mb-2 text-ink">
        {category ? category : 'All products'}
      </h1>
      <p className="text-ink/60 mb-8">{products.length} product{products.length !== 1 && 's'}</p>

      <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-10">
        <aside>
          <h2 className="font-semibold mb-3 text-ink">Categories</h2>
          <ul className="space-y-2 text-sm mb-8">
            <li>
              <Link href="/products" className={`hover:text-forest-500 ${!category ? 'text-forest-500 font-medium' : 'text-ink/70'}`}>
                All
              </Link>
            </li>
            {categoriesRaw.map((c) => (
              <li key={c.category}>
                <Link
                  href={`/products?category=${encodeURIComponent(c.category)}`}
                  className={`hover:text-forest-500 ${category === c.category ? 'text-forest-500 font-medium' : 'text-ink/70'}`}
                >
                  {c.category}
                </Link>
              </li>
            ))}
          </ul>
        </aside>

        <div>
          {products.length === 0 ? (
            <p className="text-ink/60">No products match these filters yet.</p>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product as any} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
