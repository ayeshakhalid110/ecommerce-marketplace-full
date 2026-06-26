import { Client } from '@elastic/elasticsearch'

export const PRODUCT_INDEX = 'products'

export const esClient = new Client({
  node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
})

export interface ProductDoc {
  id: string
  name: string
  description: string
  category: string
  price: number
  vendorId: string
  vendorName: string
  inventory: number
  isActive: boolean
}

export async function ensureProductIndex() {
  const exists = await esClient.indices.exists({ index: PRODUCT_INDEX })
  if (!exists) {
    await esClient.indices.create({
      index: PRODUCT_INDEX,
      mappings: {
        properties: {
          name: { type: 'text' },
          description: { type: 'text' },
          category: { type: 'keyword' },
          price: { type: 'float' },
          vendorId: { type: 'keyword' },
          vendorName: { type: 'text' },
          inventory: { type: 'integer' },
          isActive: { type: 'boolean' },
        },
      },
    })
  }
}

export async function indexProduct(doc: ProductDoc) {
  try {
    await ensureProductIndex()
    await esClient.index({
      index: PRODUCT_INDEX,
      id: doc.id,
      document: doc,
      refresh: 'wait_for',
    })
  } catch (err) {
    // Search indexing failures shouldn't break product creation/editing.
    console.error('Elasticsearch index error:', err)
  }
}

export async function deleteProductFromIndex(id: string) {
  try {
    await esClient.delete({ index: PRODUCT_INDEX, id })
  } catch (err) {
    console.error('Elasticsearch delete error:', err)
  }
}

export async function searchProducts(query: string, limit = 20) {
  const result = await esClient.search<ProductDoc>({
    index: PRODUCT_INDEX,
    size: limit,
    query: {
      bool: {
        must: [{ term: { isActive: true } }],
        should: [
          { match: { name: { query, boost: 3, fuzziness: 'AUTO' } } },
          { match: { description: { query, boost: 1 } } },
          { match: { category: { query, boost: 2 } } },
          { match: { vendorName: { query, boost: 1 } } },
        ],
        minimum_should_match: 1,
      },
    },
  })

  return result.hits.hits.map((hit) => ({ ...hit._source, _score: hit._score }))
}
