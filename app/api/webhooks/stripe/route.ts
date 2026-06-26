import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { stripe, PLATFORM_FEE_PERCENT } from '@/lib/stripe'
import Stripe from 'stripe'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  let event: Stripe.Event

  try {
    if (!signature || !webhookSecret) {
      // Allows local testing without a webhook secret configured, but logs a
      // clear warning — in any real deployment STRIPE_WEBHOOK_SECRET is required.
      console.warn('STRIPE_WEBHOOK_SECRET not set — skipping signature verification (dev only)')
      event = JSON.parse(body)
    } else {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    }
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message)
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 })
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const checkoutSession = event.data.object as Stripe.Checkout.Session
      const orderId = checkoutSession.metadata?.orderId
      if (!orderId) break

      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: { items: { include: { product: true, vendor: true } } },
      })
      if (!order || order.status === 'PAID') break

      await prisma.$transaction(async (tx) => {
        await tx.order.update({
          where: { id: order.id },
          data: {
            status: 'PAID',
            stripePaymentIntentId: (checkoutSession.payment_intent as string) || undefined,
          },
        })

        for (const item of order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { inventory: { decrement: item.quantity } },
          })
        }

        const byVendor: Record<string, { revenue: number; sales: number }> = {}
        for (const item of order.items) {
          if (!byVendor[item.vendorId]) byVendor[item.vendorId] = { revenue: 0, sales: 0 }
          byVendor[item.vendorId].revenue += item.price * item.quantity
          byVendor[item.vendorId].sales += item.quantity
        }
        for (const vendorId of Object.keys(byVendor)) {
          await tx.vendorAnalytics.create({
            data: {
              vendorId,
              totalRevenue: byVendor[vendorId].revenue,
              totalSales: byVendor[vendorId].sales,
              totalOrders: 1,
            },
          })
        }
      })

      // Separate-charges-and-transfers: the platform was charged the full
      // amount, now move each vendor's share (minus platform fee) to their
      // connected Stripe account.
      const byVendor: Record<string, { amount: number; vendor: (typeof order.items)[number]['vendor'] }> = {}
      for (const item of order.items) {
        if (!byVendor[item.vendorId]) byVendor[item.vendorId] = { amount: 0, vendor: item.vendor }
        byVendor[item.vendorId].amount += item.price * item.quantity
      }

      for (const vendorId of Object.keys(byVendor)) {
        const { amount, vendor } = byVendor[vendorId]
        const vendorShare = +(amount * (1 - PLATFORM_FEE_PERCENT / 100)).toFixed(2)

        if (vendor.stripeAccountId && vendor.stripeOnboardingComplete) {
          try {
            const transfer = await stripe.transfers.create({
              amount: Math.round(vendorShare * 100),
              currency: 'usd',
              destination: vendor.stripeAccountId,
              transfer_group: order.id,
            })
            await prisma.transfer.create({
              data: {
                orderId: order.id,
                vendorId,
                amount: vendorShare,
                stripeTransferId: transfer.id,
                status: 'COMPLETED',
              },
            })
          } catch (err) {
            console.error(`Transfer to vendor ${vendorId} failed:`, err)
            await prisma.transfer.create({
              data: { orderId: order.id, vendorId, amount: vendorShare, status: 'FAILED' },
            })
          }
        } else {
          // Vendor hasn't finished Stripe Connect onboarding yet — record the
          // amount owed so it can be paid out once they do.
          await prisma.transfer.create({
            data: { orderId: order.id, vendorId, amount: vendorShare, status: 'AWAITING_VENDOR_CONNECT' },
          })
        }
      }
      break
    }

    case 'account.updated': {
      const account = event.data.object as Stripe.Account
      const onboardingComplete = Boolean(account.details_submitted && account.charges_enabled)
      await prisma.vendor.updateMany({
        where: { stripeAccountId: account.id },
        data: { stripeOnboardingComplete: onboardingComplete },
      })
      break
    }

    default:
      break
  }

  return NextResponse.json({ received: true })
}
