import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'VENDOR') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const vendor = await prisma.vendor.findUnique({
    where: { userId: session.user.id },
    include: { products: { orderBy: { createdAt: 'desc' } } },
  })

  if (!vendor) return NextResponse.json({ error: 'Vendor profile not found' }, { status: 404 })

  return NextResponse.json(vendor)
}
