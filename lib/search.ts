import { prisma } from '@/lib/prisma'
import { searchProducts } from '@/lib/elasticsearch'
import { semanticRank } from '@/lib/embeddings'

export type SearchMode = 'elasticsearch' | 'ai-semantic' | 'fallback' | 'none'

export async function performSearch(q: string): Promise<{ hits: any[]; mode: SearchMode }> {
  if (!q) return { hits: [], mode: 'none' }

  try {
    const esHits = await searchProducts(q, 20)
    if (esHits.length > 0) {
      const normalized = esHits.map((h: any) => ({
        ...h,
        vendor: { storeName: h.vendorName },
      }))
      return { hits: normalized, mode: 'elasticsearch' }
    }
  } catch (err) {
    console.error('Elasticsearch search failed, falling back to AI/db search:', err)
  }

  const candidates = await prisma.product.findMany({
    where: { isActive: true },
    include: { vendor: { select: { storeName: true } } },
    take: 200,
  })

  const ranked = await semanticRank(q, candidates, 20)
  if (ranked.length > 0) return { hits: ranked, mode: 'ai-semantic' }

  const fallback = candidates.filter(
    (p) =>
      p.name.toLowerCase().includes(q.toLowerCase()) ||
      p.description?.toLowerCase().includes(q.toLowerCase()) ||
      p.category.toLowerCase().includes(q.toLowerCase())
  )
  return { hits: fallback, mode: 'fallback' }
}
