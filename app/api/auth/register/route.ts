import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['CUSTOMER', 'VENDOR']),
  storeName: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Please fill in all required fields correctly.' }, { status: 400 })
    }
    const { name, email, password, role, storeName } = parsed.data

    if (role === 'VENDOR' && !storeName) {
      return NextResponse.json({ error: 'Store name is required for vendor accounts.' }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 })
    }

    const hashed = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: { name, email, password: hashed, role },
    })

    await prisma.cart.create({ data: { userId: user.id } })

    if (role === 'VENDOR') {
      await prisma.vendor.create({
        data: { userId: user.id, storeName: storeName! },
      })
    }

    return NextResponse.json({ id: user.id, email: user.email }, { status: 201 })
  } catch (error) {
    console.error('Error registering user:', error)
    return NextResponse.json({ error: 'Failed to create account.' }, { status: 500 })
  }
}
