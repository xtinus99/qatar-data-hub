'use client'
import { Badge } from '@/components/ui/badge'
import { useDatasetStore } from '@/lib/store'
import { useQuery } from '@tanstack/react-query'
import type { OdsDataset } from '@/lib/ods/types'

export function ContextBadge() {
  const selectedDatasetId = useDatasetStore((s) => s.selectedDatasetId)

  const { data: dataset } = useQuery<OdsDataset>({
    queryKey: ['dataset', selectedDatasetId],
    queryFn: () =>
      fetch(`/api/datasets/${selectedDatasetId}`).then((r) => r.json()),
    enabled: !!selectedDatasetId,
  })

  if (!selectedDatasetId) {
    return (
      <span className="text-xs text-muted-foreground">No dataset selected</span>
    )
  }

  const title = dataset?.metas?.default?.title ?? selectedDatasetId

  return (
    <Badge variant="secondary" className="text-xs max-w-[200px] truncate">
      {title}
    </Badge>
  )
}
