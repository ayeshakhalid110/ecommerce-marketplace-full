import OpenAI from 'openai'

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null

const EMBEDDING_MODEL = 'text-embedding-3-small'

/**
 * Generates a vector embedding for a piece of text. Returns null if no
 * OPENAI_API_KEY is configured, so callers can fall back to keyword search.
 */
export async function generateEmbedding(text: string): Promise<number[] | null> {
  if (!openai) return null
  try {
    const response = await openai.embeddings.create({
      model: EMBEDDING_MODEL,
      input: text.slice(0, 8000),
    })
    return response.data[0].embedding
  } catch (err) {
    console.error('OpenAI embedding error:', err)
    return null
  }
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a.length || !b.length || a.length !== b.length) return 0
  let dot = 0
  let magA = 0
  let magB = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    magA += a[i] * a[i]
    magB += b[i] * b[i]
  }
  if (magA === 0 || magB === 0) return 0
  return dot / (Math.sqrt(magA) * Math.sqrt(magB))
}

/**
 * Ranks products by semantic similarity to a query using OpenAI embeddings.
 * Used as an AI-powered layer on top of (or as a fallback to) Elasticsearch
 * keyword search — useful for queries like "cozy winter gift" that don't
 * literally match any product text.
 */
export async function semanticRank<T extends { embedding: number[] }>(
  query: string,
  products: T[],
  topK = 10
): Promise<(T & { similarity: number })[]> {
  const queryEmbedding = await generateEmbedding(query)
  if (!queryEmbedding) return []

  return products
    .map((p) => ({ ...p, similarity: cosineSimilarity(queryEmbedding, p.embedding) }))
    .filter((p) => p.similarity > 0.2)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK)
}
