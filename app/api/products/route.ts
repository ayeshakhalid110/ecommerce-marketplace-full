import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { indexProduct } from '@/lib/elasticsearch'
import { generateEmbedding } from '@/lib/embeddings'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const vendorId = searchParams.get('vendorId')
    const minPrice = searchParams.get('minPrice')
    const maxPrice = searchParams.get('maxPrice')

    const where: any = {}
    if (!vendorId) where.isActive = true
    if (category) where.category = category
    if (vendorId) where.vendorId = vendorId
    if (minPrice || maxPrice) {
      where.price = {}
      if (minPrice) where.price.gte = parseFloat(minPrice)
      if (maxPrice) where.price.lte = parseFloat(maxPrice)
    }

    const products = await prisma.product.findMany({
      where,
      include: { vendor: { select: { id: true, storeName: true } } },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(products)
  } catch (error) {
    console.error('Error fetching products:', error)
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'VENDOR') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, description, price, inventory, images, category } = body

    if (!name || !price || !category) {
      return NextResponse.json({ error: 'Name, price, and category are required.' }, { status: 400 })
    }

    const vendor = await prisma.vendor.findUnique({ where: { userId: session.user.id } })
    if (!vendor) {
      return NextResponse.json({ error: 'Vendor profile not found' }, { status: 404 })
    }

    const embedding = await generateEmbedding(`${name} ${description || ''} ${category}`)

    const product = await prisma.product.create({
      data: {
        name,
        description: description || '',
        price: parseFloat(price),
        inventory: parseInt(inventory) || 0,
        images: images || '',
        category,
        vendorId: vendor.id,
        embedding: embedding || [],
      },
      include: { vendor: { select: { storeName: true } } },
    })

    await indexProduct({
      id: product.id,
      name: product.name,
      description: product.description || '',
      category: product.category,
      price: product.price,
      vendorId: vendor.id,
      vendorName: vendor.storeName,
      inventory: product.inventory,
      isActive: product.isActive,
    })

    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    console.error('Error creating product:', error)
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 })
  }
}
