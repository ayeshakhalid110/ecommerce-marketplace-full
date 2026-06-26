import { NextRequest, NextResponse } from 'next/server'
import { performSearch } from '@/lib/search'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const q = searchParams.get('q') || ''
    const { hits, mode } = await performSearch(q)
    return NextResponse.json({ hits, total: hits.length, mode })
  } catch (error) {
    console.error('Error searching products:', error)
    return NextResponse.json({ error: 'Search failed' }, { status: 500 })
  }
}
