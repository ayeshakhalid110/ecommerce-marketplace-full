import { performSearch } from '@/lib/search'
import ProductCard from '@/components/ProductCard'
import { Sparkles, Zap } from 'lucide-react'

export default async function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = searchParams.q || ''
  const { hits, mode } = q ? await performSearch(q) : { hits: [], mode: 'none' as const }

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="font-display text-3xl mb-2 text-ink">Search results for "{q}"</h1>
      <div className="flex items-center gap-2 mb-8 text-ink/60">
        <span>{hits.length} product{hits.length !== 1 && 's'} found</span>
        {mode === 'ai-semantic' && (
          <span className="flex items-center gap-1 rounded-sm bg-amber-50 px-2 py-1 text-xs font-medium text-amber-600">
            <Sparkles size={12} /> AI semantic match
          </span>
        )}
        {mode === 'elasticsearch' && (
          <span className="flex items-center gap-1 rounded-sm bg-forest-50 px-2 py-1 text-xs font-medium text-forest-600">
            <Zap size={12} /> Elasticsearch
          </span>
        )}
      </div>

      {hits.length === 0 ? (
        <p className="text-ink/60">No products matched your search. Try a different term.</p>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {hits.map((p: any) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  )
}
