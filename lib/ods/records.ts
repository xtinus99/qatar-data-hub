import { cacheLife } from 'next/cache'
import { fromCatalog } from '@opendatasoft/api-client'
import { client } from './client'
import type { OdsRecordsResponse } from './types'

export async function fetchRecords(
  datasetId: string,
  params: { limit?: number; offset?: number }
): Promise<OdsRecordsResponse> {
  'use cache'
  cacheLife('hours')

  // ODS hard cap: limit max = 100. Silently clamp to prevent truncation surprises.
  const safeLimit = Math.min(params.limit ?? 25, 100)

  const query = fromCatalog()
    .dataset(datasetId)
    .records()
    .limit(safeLimit)
    .offset(params.offset ?? 0)

  return client.get(query) as Promise<OdsRecordsResponse>
}
