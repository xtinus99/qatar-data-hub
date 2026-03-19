'use client'
import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { DatasetCard } from './DatasetCard'
import { useDatasetFilters } from '@/hooks/useDatasetFilters'
import type { OdsCatalogResponse } from '@/lib/ods/types'

export function DatasetGrid() {
  const [filters, setFilters] = useDatasetFilters()
  const [debouncedQ, setDebouncedQ] = useState(filters.q)

  // Debounce search query — 300ms to avoid ODS rate limits on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQ(filters.q), 300)
    return () => clearTimeout(timer)
  }, [filters.q])

  const queryParams = new URLSearchParams({
    q: debouncedQ,
    sort: filters.sort,
    offset: String(filters.offset),
    limit: '20',
  })
  if (filters.publisher) queryParams.set('publisher', filters.publisher)
  filters.themes.forEach((t) => queryParams.append('theme', t))

  const { data, isPending, isError } = useQuery<OdsCatalogResponse>({
    queryKey: ['datasets', debouncedQ, filters.themes, filters.publisher, filters.sort, filters.offset],
    queryFn: () =>
      fetch(`/api/datasets?${queryParams}`).then((r) => r.json()),
  })

  const datasets = data?.results ?? []
  const totalCount = data?.total_count ?? 0
  const hasMore = filters.offset + 20 < totalCount

  if (isError) {
    return (
      <div className="text-sm text-destructive p-4 border border-destructive/20 rounded">
        Failed to load datasets. Please try again.
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4">
      <div className="text-sm text-muted-foreground">
        {isPending ? 'Loading...' : `${totalCount.toLocaleString()} datasets`}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isPending
          ? Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-36 rounded-lg" />
            ))
          : datasets.map((dataset) => (
              <DatasetCard key={dataset.dataset_id} dataset={dataset} />
            ))}
      </div>

      {hasMore && (
        <div className="flex justify-center pt-4">
          <Button
            variant="outline"
            onClick={() => setFilters({ offset: filters.offset + 20 })}
          >
            Load more
          </Button>
        </div>
      )}
    </div>
  )
}
