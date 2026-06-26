import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login?callbackUrl=/dashboard/vendor')

  const isVendor = session.user.role === 'VENDOR'
  const isAdmin = session.user.role === 'ADMIN'

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-10">
        <aside className="space-y-1">
          {isVendor && (
            <>
              <Link href="/dashboard/vendor" className="block rounded-sm px-3 py-2 text-sm font-medium text-ink hover:bg-stone-100">Overview</Link>
              <Link href="/dashboard/vendor/products" className="block rounded-sm px-3 py-2 text-sm font-medium text-ink hover:bg-stone-100">Products</Link>
              <Link href="/dashboard/vendor/orders" className="block rounded-sm px-3 py-2 text-sm font-medium text-ink hover:bg-stone-100">Orders</Link>
              <Link href="/dashboard/vendor/analytics" className="block rounded-sm px-3 py-2 text-sm font-medium text-ink hover:bg-stone-100">Analytics</Link>
            </>
          )}
          {isAdmin && (
            <Link href="/dashboard/admin" className="block rounded-sm px-3 py-2 text-sm font-medium text-ink hover:bg-stone-100">Admin overview</Link>
          )}
        </aside>
        <div>{children}</div>
      </div>
    </div>
  )
}
