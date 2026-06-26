import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { stripe, PLATFORM_FEE_PERCENT } from '@/lib/stripe'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'You must be signed in to check out.' }, { status: 401 })
    }

    const body = await request.json()
    const { items } = body as { items: { productId: string; quantity: number }[] }

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'No items in cart' }, { status: 400 })
    }

    const products = await prisma.product.findMany({
      where: { id: { in: items.map((i) => i.productId) } },
      include: { vendor: true },
    })

    for (const item of items) {
      const product = products.find((p) => p.id === item.productId)
      if (!product) return NextResponse.json({ error: `Product ${item.productId} not found` }, { status: 404 })
      if (product.inventory < item.quantity) {
        return NextResponse.json({ error: `Insufficient inventory for ${product.name}` }, { status: 400 })
      }
    }

    const totalAmount = items.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId)!
      return sum + product.price * item.quantity
    }, 0)
    const platformFeeAmount = +(totalAmount * (PLATFORM_FEE_PERCENT / 100)).toFixed(2)

    // Create the order up front as PENDING. Stripe will tell us via webhook
    // when payment actually succeeds, and we flip it to PAID then — we never
    // trust the browser redirect alone to confirm payment.
    const order = await prisma.order.create({
      data: {
        userId: session.user.id,
        totalAmount,
        platformFeeAmount,
        status: 'PENDING',
        items: {
          create: items.map((item) => {
            const product = products.find((p) => p.id === item.productId)!
            return {
              productId: product.id,
              vendorId: product.vendorId,
              quantity: item.quantity,
              price: product.price,
            }
          }),
        },
      },
    })

    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: session.user.email || undefined,
      line_items: items.map((item) => {
        const product = products.find((p) => p.id === item.productId)!
        return {
          quantity: item.quantity,
          price_data: {
            currency: 'usd',
            unit_amount: Math.round(product.price * 100),
            product_data: {
              name: product.name,
              description: `Sold by ${product.vendor.storeName}`,
            },
          },
        }
      }),
      metadata: { orderId: order.id },
      success_url: `${baseUrl}/checkout/success?orderId=${order.id}`,
      cancel_url: `${baseUrl}/checkout`,
    })

    await prisma.order.update({
      where: { id: order.id },
      data: { stripeCheckoutSessionId: checkoutSession.id },
    })

    return NextResponse.json({ url: checkoutSession.url, orderId: order.id }, { status: 201 })
  } catch (error: any) {
    console.error('Error processing checkout:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to process checkout. Check STRIPE_SECRET_KEY is configured.' },
      { status: 500 }
    )
  }
}
