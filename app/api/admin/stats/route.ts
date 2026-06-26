import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const [userCount, vendorCount, productCount, orders] = await Promise.all([
    prisma.user.count(),
    prisma.vendor.count(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.order.findMany({ include: { user: { select: { email: true } } }, orderBy: { createdAt: 'desc' }, take: 20 }),
  ])

  const totalRevenue = orders.reduce((sum, o) => sum + (o.status === 'PAID' ? o.totalAmount : 0), 0)

  const vendors = await prisma.vendor.findMany({
    include: { user: { select: { email: true } }, _count: { select: { products: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({
    summary: { userCount, vendorCount, productCount, totalRevenue },
    recentOrders: orders,
    vendors,
  })
}
