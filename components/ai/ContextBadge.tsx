'use client'
import { Badge } from '@/components/ui/badge'
import { useDatasetStore } from '@/lib/store'
import { useQueries } from '@tanstack/react-query'
import type { OdsDataset } from '@/lib/ods/types'

export function ContextBadge() {
  const selectedDatasets = useDatasetStore((s) => s.selectedDatasets)
  const selectedDatasetId = useDatasetStore((s) => s.selectedDatasetId)

  // Use selectedDatasets[] if populated; fall back to selectedDatasetId for single-select compat
  const idsToShow = selectedDatasets.length > 0
    ? selectedDatasets
    : selectedDatasetId ? [selectedDatasetId] : []

  const results = useQueries({
    queries: idsToShow.map((id) => ({
      queryKey: ['dataset', id],
      queryFn: (): Promise<OdsDataset> =>
        fetch(`/api/datasets/${id}`).then((r) => r.json()),
      enabled: !!id,
    })),
  })

  if (idsToShow.length === 0) {
    return (
      <span className="text-xs text-muted-foreground">No dataset selected</span>
    )
  }

  const titles = results
    .map((r) => r.data?.metas?.default?.title)
    .filter(Boolean) as string[]

  if (titles.length === 0) {
    // Still loading — show IDs as fallback
    return (
      <Badge variant="secondary" className="text-xs">
        {idsToShow.length} dataset{idsToShow.length !== 1 ? 's' : ''}
      </Badge>
    )
  }

  if (titles.length === 1) {
    return (
      <Badge variant="secondary" className="text-xs max-w-[200px] truncate">
        {titles[0]}
      </Badge>
    )
  }

  // Multiple: show first title + count
  return (
    <div className="flex items-center gap-1 flex-wrap">
      <Badge variant="secondary" className="text-xs max-w-[150px] truncate">
        {titles[0]}
      </Badge>
      <Badge variant="outline" className="text-xs">
        +{titles.length - 1} more
      </Badge>
    </div>
  )
}
