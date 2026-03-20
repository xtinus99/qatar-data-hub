'use client'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useDatasetStore } from '@/lib/store'

const MAX_SELECTED_DATASETS = 5

export function SelectionBar() {
  const selectedDatasets = useDatasetStore((s) => s.selectedDatasets)
  const clearSelectedDatasets = useDatasetStore((s) => s.clearSelectedDatasets)

  if (selectedDatasets.length === 0) return null

  const isAtLimit = selectedDatasets.length >= MAX_SELECTED_DATASETS

  return (
    <div className="border-b bg-muted/40 px-6 py-2 flex items-center gap-3 shrink-0">
      <Badge variant="secondary" className="text-xs">
        {selectedDatasets.length} dataset{selectedDatasets.length !== 1 ? 's' : ''} selected
      </Badge>
      {isAtLimit && (
        <span className="text-xs text-muted-foreground">
          Maximum {MAX_SELECTED_DATASETS} datasets selected
        </span>
      )}
      <div className="ml-auto">
        <Button
          variant="ghost"
          size="sm"
          className="text-xs h-7"
          onClick={clearSelectedDatasets}
        >
          Clear All
        </Button>
      </div>
    </div>
  )
}
