import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'VENDOR') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const vendor = await prisma.vendor.findUnique({ where: { userId: session.user.id } })
    if (!vendor) return NextResponse.json({ error: 'Vendor profile not found' }, { status: 404 })

    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || '30'

    const since = new Date()
    since.setDate(since.getDate() - parseInt(period))

    const analytics = await prisma.vendorAnalytics.findMany({
      where: { vendorId: vendor.id, date: { gte: since } },
      orderBy: { date: 'asc' },
    })

    const totalRevenue = analytics.reduce((sum, a) => sum + a.totalRevenue, 0)
    const totalSales = analytics.reduce((sum, a) => sum + a.totalSales, 0)
    const totalOrders = analytics.reduce((sum, a) => sum + a.totalOrders, 0)

    // Group by day for the chart
    const byDay: Record<string, { date: string; totalRevenue: number }> = {}
    for (const a of analytics) {
      const key = a.date.toISOString().slice(0, 10)
      if (!byDay[key]) byDay[key] = { date: key, totalRevenue: 0 }
      byDay[key].totalRevenue += a.totalRevenue
    }
    const dailyAnalytics = Object.values(byDay)

    const recentOrders = await prisma.order.findMany({
      where: { items: { some: { vendorId: vendor.id } } },
      include: {
        items: { where: { vendorId: vendor.id }, include: { product: true } },
        user: { select: { email: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    })

    const topProducts = await prisma.product.findMany({
      where: { vendorId: vendor.id },
      include: { _count: { select: { orderItems: true } } },
      orderBy: { orderItems: { _count: 'desc' } },
      take: 5,
    })

    return NextResponse.json({
      summary: { totalRevenue, totalSales, totalOrders },
      dailyAnalytics,
      recentOrders,
      topProducts,
    })
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 })
  }
}
