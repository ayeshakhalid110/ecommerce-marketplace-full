import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { indexProduct } from '../lib/elasticsearch'
import { generateEmbedding } from '../lib/embeddings'

const prisma = new PrismaClient()

async function main() {
  const password = await bcrypt.hash('password123', 10)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@marketplace.com' },
    update: {},
    create: {
      email: 'admin@marketplace.com',
      name: 'Site Admin',
      password,
      role: 'ADMIN',
    },
  })

  const vendorUser1 = await prisma.user.upsert({
    where: { email: 'vendor1@marketplace.com' },
    update: {},
    create: {
      email: 'vendor1@marketplace.com',
      name: 'Amelia Stone',
      password,
      role: 'VENDOR',
    },
  })

  const vendorUser2 = await prisma.user.upsert({
    where: { email: 'vendor2@marketplace.com' },
    update: {},
    create: {
      email: 'vendor2@marketplace.com',
      name: 'Hamza Iqbal',
      password,
      role: 'VENDOR',
    },
  })

  const customer = await prisma.user.upsert({
    where: { email: 'customer@marketplace.com' },
    update: {},
    create: {
      email: 'customer@marketplace.com',
      name: 'Sara Khan',
      password,
      role: 'CUSTOMER',
    },
  })

  await prisma.cart.upsert({
    where: { userId: customer.id },
    update: {},
    create: { userId: customer.id },
  })

  const vendor1 = await prisma.vendor.upsert({
    where: { userId: vendorUser1.id },
    update: {},
    create: {
      userId: vendorUser1.id,
      storeName: 'Stone & Co. Goods',
      description: 'Handpicked home and lifestyle essentials.',
    },
  })

  const vendor2 = await prisma.vendor.upsert({
    where: { userId: vendorUser2.id },
    update: {},
    create: {
      userId: vendorUser2.id,
      storeName: 'Iqbal Tech Bazaar',
      description: 'Affordable, quality electronics and gadgets.',
    },
  })

  const products = [
    { vendorId: vendor1.id, name: 'Ceramic Pour-Over Coffee Set', description: 'Hand-glazed ceramic dripper with matching mug, made for slow mornings.', price: 38.0, inventory: 24, category: 'Home', images: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085' },
    { vendorId: vendor1.id, name: 'Woven Wool Throw Blanket', description: 'Soft, oversized throw woven from recycled wool fibers.', price: 64.0, inventory: 15, category: 'Home', images: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b' },
    { vendorId: vendor1.id, name: 'Brass Desk Lamp', description: 'Minimalist brass lamp with a warm dimmable bulb.', price: 89.0, inventory: 8, category: 'Home', images: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c' },
    { vendorId: vendor1.id, name: 'Linen Apron', description: 'Heavyweight stonewashed linen apron with adjustable straps.', price: 42.0, inventory: 30, category: 'Lifestyle', images: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2' },
    { vendorId: vendor2.id, name: 'Wireless Noise-Cancelling Headphones', description: '30-hour battery life with adaptive noise cancellation.', price: 129.0, inventory: 12, category: 'Electronics', images: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e' },
    { vendorId: vendor2.id, name: 'Mechanical Keyboard', description: 'Hot-swappable mechanical keyboard with hot tactile switches.', price: 79.0, inventory: 20, category: 'Electronics', images: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3' },
    { vendorId: vendor2.id, name: 'Smart Fitness Band', description: 'Track sleep, heart rate, and workouts with a week-long battery.', price: 45.0, inventory: 5, category: 'Electronics', images: 'https://images.unsplash.com/photo-1576243345690-4e4b79b63288' },
    { vendorId: vendor2.id, name: 'Portable Bluetooth Speaker', description: 'Compact, waterproof speaker with deep bass.', price: 35.0, inventory: 0, category: 'Electronics', images: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1' },
  ]

  for (const p of products) {
    const existing = await prisma.product.findFirst({ where: { name: p.name, vendorId: p.vendorId } })
    if (!existing) {
      const embedding = await generateEmbedding(`${p.name} ${p.description} ${p.category}`)
      const created = await prisma.product.create({ data: { ...p, embedding: embedding || [] } })

      const vendor = created.vendorId === vendor1.id ? vendor1 : vendor2
      try {
        await indexProduct({
          id: created.id,
          name: created.name,
          description: created.description || '',
          category: created.category,
          price: created.price,
          vendorId: created.vendorId,
          vendorName: vendor.storeName,
          inventory: created.inventory,
          isActive: created.isActive,
        })
      } catch {
        console.log('  (Elasticsearch not reachable — skipping search index for', created.name + ')')
      }
    }
  }

  console.log('Seed complete. Demo accounts (password: password123):')
  console.log('  admin@marketplace.com')
  console.log('  vendor1@marketplace.com')
  console.log('  vendor2@marketplace.com')
  console.log('  customer@marketplace.com')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
