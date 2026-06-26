import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { indexProduct, deleteProductFromIndex } from '@/lib/elasticsearch'
import { generateEmbedding } from '@/lib/embeddings'

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: { vendor: { select: { storeName: true } } },
  })
  if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 })
  return NextResponse.json(product)
}

async function getOwnedProduct(productId: string, userId: string) {
  const vendor = await prisma.vendor.findUnique({ where: { userId } })
  if (!vendor) return null
  const product = await prisma.product.findUnique({ where: { id: productId } })
  if (!product || product.vendorId !== vendor.id) return null
  return product
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'VENDOR') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const owned = await getOwnedProduct(params.id, session.user.id)
  if (!owned) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const vendor = await prisma.vendor.findUnique({ where: { userId: session.user.id } })
  const body = await request.json()

  const shouldReEmbed = body.name || body.description || body.category
  const embedding = shouldReEmbed
    ? await generateEmbedding(`${body.name || owned.name} ${body.description ?? owned.description ?? ''} ${body.category || owned.category}`)
    : undefined

  const updated = await prisma.product.update({
    where: { id: params.id },
    data: {
      name: body.name,
      description: body.description,
      price: body.price !== undefined ? parseFloat(body.price) : undefined,
      inventory: body.inventory !== undefined ? parseInt(body.inventory) : undefined,
      images: body.images,
      category: body.category,
      isActive: body.isActive,
      ...(embedding ? { embedding } : {}),
    },
  })

  if (vendor) {
    if (updated.isActive) {
      await indexProduct({
        id: updated.id,
        name: updated.name,
        description: updated.description || '',
        category: updated.category,
        price: updated.price,
        vendorId: vendor.id,
        vendorName: vendor.storeName,
        inventory: updated.inventory,
        isActive: updated.isActive,
      })
    } else {
      await deleteProductFromIndex(updated.id)
    }
  }

  return NextResponse.json(updated)
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'VENDOR') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const owned = await getOwnedProduct(params.id, session.user.id)
  if (!owned) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await prisma.product.update({ where: { id: params.id }, data: { isActive: false } })
  await deleteProductFromIndex(params.id)
  return NextResponse.json({ success: true })
}
