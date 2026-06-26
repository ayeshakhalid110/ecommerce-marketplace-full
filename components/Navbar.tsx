'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { ShoppingBag, Store, LogOut, User } from 'lucide-react'
import { useCart } from '@/store/cart'
import { useEffect, useState } from 'react'
import SearchBar from './SearchBar'

export default function Navbar() {
  const { data: session } = useSession()
  const count = useCart((s) => s.count())
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-stone-50/90 backdrop-blur">
      <div className="container mx-auto flex items-center gap-6 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-forest-500 text-stone-50 font-display text-lg">M</span>
          <span className="font-display text-xl tracking-tight text-ink">Marketstead</span>
        </Link>

        <div className="hidden flex-1 md:block max-w-md">
          <SearchBar compact />
        </div>

        <nav className="ml-auto flex items-center gap-5 text-sm font-medium text-ink">
          <Link href="/products" className="hidden sm:inline hover:text-forest-500 transition-colors">
            Shop
          </Link>

          {session?.user?.role === 'VENDOR' && (
            <Link href="/dashboard/vendor" className="hidden sm:flex items-center gap-1 hover:text-forest-500 transition-colors">
              <Store size={16} /> Vendor
            </Link>
          )}
          {session?.user?.role === 'ADMIN' && (
            <Link href="/dashboard/admin" className="hidden sm:inline hover:text-forest-500 transition-colors">
              Admin
            </Link>
          )}

          <Link href="/cart" className="relative flex items-center hover:text-forest-500 transition-colors">
            <ShoppingBag size={20} />
            {mounted && count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>

          {session ? (
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="flex items-center gap-1 hover:text-forest-500 transition-colors"
              title={session.user?.email || ''}
            >
              <LogOut size={18} />
            </button>
          ) : (
            <Link href="/login" className="flex items-center gap-1 hover:text-forest-500 transition-colors">
              <User size={18} />
              <span className="hidden sm:inline">Sign in</span>
            </Link>
          )}
        </nav>
      </div>
      <div className="px-4 pb-3 md:hidden">
        <SearchBar compact />
      </div>
    </header>
  )
}
