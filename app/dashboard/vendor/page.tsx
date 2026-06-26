import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { formatPrice } from '@/lib/utils'
import Link from 'next/link'
import StripeConnectBanner from '@/components/StripeConnectBanner'

export default async function VendorOverviewPage() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'VENDOR') redirect('/login')

  const vendor = await prisma.vendor.findUnique({
    where: { userId: session.user.id },
    include: { products: true },
  })

  if (!vendor) {
    return (
      <div className="rounded-sm border border-stone-200 bg-white p-8 text-center">
        <p className="text-ink/70">No vendor profile found for this account.</p>
      </div>
    )
  }

  const orderCount = await prisma.orderItem.count({ where: { vendorId: vendor.id } })
  const revenue = await prisma.orderItem.aggregate({
    where: { vendorId: vendor.id },
    _sum: { price: true },
  })
  const lowStock = vendor.products.filter((p) => p.isActive && p.inventory > 0 && p.inventory < 10)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-ink">{vendor.storeName}</h1>
        <p className="text-ink/60">{vendor.description}</p>
      </div>

      <StripeConnectBanner stripeOnboardingComplete={vendor.stripeOnboardingComplete} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="rounded-sm border border-stone-200 bg-white p-6">
          <div className="text-sm text-ink/50 mb-1">Active products</div>
          <div className="text-2xl font-semibold text-ink">{vendor.products.filter((p) => p.isActive).length}</div>
        </div>
        <div className="rounded-sm border border-stone-200 bg-white p-6">
          <div className="text-sm text-ink/50 mb-1">Items sold</div>
          <div className="text-2xl font-semibold text-ink">{orderCount}</div>
        </div>
        <div className="rounded-sm border border-stone-200 bg-white p-6">
          <div className="text-sm text-ink/50 mb-1">Total revenue</div>
          <div className="text-2xl font-semibold text-ink">{formatPrice(revenue._sum.price || 0)}</div>
        </div>
      </div>

      {lowStock.length > 0 && (
        <div className="rounded-sm border border-amber-400 bg-amber-50 p-4">
          <p className="font-medium text-ink mb-1">Low stock alert</p>
          <p className="text-sm text-ink/70">{lowStock.map((p) => p.name).join(', ')} {lowStock.length === 1 ? 'is' : 'are'} running low.</p>
        </div>
      )}

      <Link href="/dashboard/vendor/products" className="inline-block rounded-sm bg-forest-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-forest-600 transition-colors">
        Manage products
      </Link>
    </div>
  )
}
