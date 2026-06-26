import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import ProductCard from '@/components/ProductCard'
import { Truck, ShieldCheck, Sparkles } from 'lucide-react'

export default async function Home() {
  const featuredProducts = await prisma.product.findMany({
    where: { isActive: true },
    include: { vendor: { select: { storeName: true } } },
    orderBy: { createdAt: 'desc' },
    take: 8,
  })

  const categoriesRaw = await prisma.product.findMany({
    select: { category: true },
    distinct: ['category'],
  })
  const categories = categoriesRaw.map((c) => c.category)

  return (
    <div>
      <section className="bg-forest-600 text-stone-50">
        <div className="container mx-auto px-4 py-20 md:py-28">
          <p className="font-display text-amber-400 mb-3 tracking-wide">A marketplace, not a megastore</p>
          <h1 className="font-display text-4xl md:text-6xl leading-tight max-w-2xl mb-6">
            Goods made by people you can actually find.
          </h1>
          <p className="text-stone-200 text-lg max-w-xl mb-8">
            Browse handpicked home goods and electronics from independent vendors, with real inventory and straightforward checkout.
          </p>
          <div className="flex gap-4">
            <Link href="/products" className="rounded-sm bg-amber-500 px-6 py-3 font-medium text-ink hover:bg-amber-400 transition-colors">
              Browse products
            </Link>
            <Link href="/register" className="rounded-sm border border-stone-300/40 px-6 py-3 font-medium hover:bg-white/10 transition-colors">
              Sell on Marketstead
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="font-display text-2xl mb-6 text-ink">Shop by category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/products?category=${encodeURIComponent(cat)}`}
                className="rounded-sm border border-stone-200 bg-white p-6 text-center font-medium text-ink hover:border-forest-500 hover:text-forest-500 transition-colors"
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 bg-stone-100">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-display text-2xl text-ink">Featured products</h2>
            <Link href="/products" className="text-forest-500 font-medium hover:underline">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product as any} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="text-center">
            <Truck className="mx-auto mb-3 text-forest-500" size={32} />
            <h3 className="font-display text-lg mb-1 text-ink">Real inventory</h3>
            <p className="text-ink/60 text-sm">Stock levels update the moment an order is placed.</p>
          </div>
          <div className="text-center">
            <ShieldCheck className="mx-auto mb-3 text-forest-500" size={32} />
            <h3 className="font-display text-lg mb-1 text-ink">Simple, secure checkout</h3>
            <p className="text-ink/60 text-sm">One cart, one checkout, even across multiple vendors.</p>
          </div>
          <div className="text-center">
            <Sparkles className="mx-auto mb-3 text-forest-500" size={32} />
            <h3 className="font-display text-lg mb-1 text-ink">Vendor analytics</h3>
            <p className="text-ink/60 text-sm">Every vendor gets a dashboard with sales and revenue trends.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
