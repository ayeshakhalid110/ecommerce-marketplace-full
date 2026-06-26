'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'

export default function SearchBar({ compact = false }: { compact?: boolean }) {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [show, setShow] = useState(false)
  const router = useRouter()
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setShow(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value
    setQuery(value)
    if (value.trim().length > 1) {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(value)}`)
        const data = await res.json()
        setSuggestions(data.hits || [])
        setShow(true)
      } catch {
        setSuggestions([])
      }
    } else {
      setShow(false)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query)}`)
      setShow(false)
    }
  }

  return (
    <div ref={boxRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          value={query}
          onChange={handleChange}
          placeholder="Search products, categories, vendors..."
          className={`w-full rounded-sm border border-stone-200 bg-white text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-forest-500 ${
            compact ? 'px-4 py-2 text-sm' : 'px-6 py-4 text-base shadow-lg'
          }`}
        />
        <button
          type="submit"
          aria-label="Search"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm bg-forest-500 p-2 text-white hover:bg-forest-600 transition-colors"
        >
          <Search size={compact ? 16 : 20} />
        </button>
      </form>

      {show && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-96 overflow-auto rounded-sm border border-stone-200 bg-white shadow-xl">
          {suggestions.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.id}`}
              className="block border-b border-stone-100 px-4 py-3 hover:bg-stone-50"
              onClick={() => setShow(false)}
            >
              <div className="font-medium text-ink">{product.name}</div>
              <div className="text-sm text-ink/50">
                {product.category} — ${Number(product.price).toFixed(2)}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
