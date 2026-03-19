import { cacheLife } from 'next/cache'
import { fromCatalog } from '@opendatasoft/api-client'
import { client } from './client'
import type { OdsCatalogResponse, OdsDataset } from './types'

export async function fetchDatasets(params: {
  q?: string
  themes?: string[]
  publisher?: string
  limit?: number
  offset?: number
  orderBy?: string
}): Promise<OdsCatalogResponse> {
  'use cache'
  cacheLife('hours')

  let query = fromCatalog()
    .datasets()
    .limit(params.limit ?? 20)
    .offset(params.offset ?? 0)
    .orderBy(params.orderBy ?? '-modified')

  if (params.q) query = query.where(`search("${params.q}")`)

  for (const theme of params.themes ?? []) {
    query = query.refine(`theme:${theme}`)
  }

  if (params.publisher) query = query.refine(`publisher:${params.publisher}`)

  return client.get(query) as Promise<OdsCatalogResponse>
}

export async function fetchDatasetById(datasetId: string): Promise<OdsDataset> {
  'use cache'
  cacheLife('hours')

  const query = fromCatalog().dataset(datasetId).itself()
  return client.get(query) as Promise<OdsDataset>
}

export async function fetchCatalogFacets() {
  'use cache'
  cacheLife('hours')

  // limit=0 returns only facet data, no results rows
  // .facet() takes a single string; chain twice for theme + publisher
  const query = fromCatalog()
    .datasets()
    .limit(0)
    .facet('theme')
    .facet('publisher')

  return client.get(query)
}
