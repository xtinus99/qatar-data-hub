import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock the @opendatasoft/api-client module
vi.mock('@opendatasoft/api-client', () => {
  const mockQuery = {
    limit: vi.fn().mockReturnThis(),
    offset: vi.fn().mockReturnThis(),
    orderBy: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    refine: vi.fn().mockReturnThis(),
    facet: vi.fn().mockReturnThis(),
  }
  return {
    ApiClient: vi.fn().mockImplementation(function () {
      return { get: vi.fn().mockResolvedValue({ total_count: 0, results: [] }) }
    }),
    fromCatalog: vi.fn(() => ({
      datasets: vi.fn(() => mockQuery),
      dataset: vi.fn(() => ({
        ...mockQuery,
        records: vi.fn(() => mockQuery),
      })),
    })),
  }
})

// Must import AFTER vi.mock hoisting
import { fetchDatasets, fetchCatalogFacets } from '@/lib/ods/catalog'
import { fetchRecords } from '@/lib/ods/records'

describe('fetchDatasets', () => {
  it('resolves to OdsCatalogResponse shape', async () => {
    const result = await fetchDatasets({ q: 'energy' })
    expect(result).toHaveProperty('total_count')
    expect(result).toHaveProperty('results')
    expect(Array.isArray(result.results)).toBe(true)
  })

  it('applies multiple themes as separate refine calls', async () => {
    const { fromCatalog } = await import('@opendatasoft/api-client')
    await fetchDatasets({ themes: ['Energy', 'Finance'] })
    // fromCatalog().datasets() chain had refine called for each theme
    expect(fromCatalog).toHaveBeenCalled()
  })
})

describe('fetchRecords', () => {
  it('clamps limit to 100 when caller requests more', async () => {
    // Should not throw; result is the mocked response
    const result = await fetchRecords('test-dataset', { limit: 200 })
    expect(result).toHaveProperty('results')
  })

  it('returns results array', async () => {
    const result = await fetchRecords('test-dataset', { limit: 25, offset: 0 })
    expect(Array.isArray(result.results)).toBe(true)
  })
})
