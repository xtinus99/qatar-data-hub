'use client'
import { useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useDatasetStore } from '@/lib/store'
import { NotebookCreatorModal } from '@/components/notebook/NotebookCreatorModal'
import { NlmUnavailableBanner } from '@/components/notebook/NlmUnavailableBanner'

const MAX_SELECTED_DATASETS = 5

export function SelectionBar() {
  const selectedDatasets = useDatasetStore((s) => s.selectedDatasets)
  const clearSelectedDatasets = useDatasetStore((s) => s.clearSelectedDatasets)
  const nlmHealth = useDatasetStore((s) => s.nlmHealth)
  const setNlmHealth = useDatasetStore((s) => s.setNlmHealth)

  if (selectedDatasets.length === 0) return null

  const isAtLimit = selectedDatasets.length >= MAX_SELECTED_DATASETS

  const isStale = !nlmHealth.checkedAt || Date.now() - nlmHealth.checkedAt > 5 * 60 * 1000

  useEffect(() => {
    if (!isStale) return
    fetch('/api/notebooks/health')
      .then((res) => res.json())
      .then((data) => {
        const status = !data.nlm_authenticated
          ? 'auth_expired'
          : data.status === 'ok'
          ? 'ok'
          : 'unavailable'
        setNlmHealth({ status, checkedAt: Date.now() })
      })
      .catch(() => setNlmHealth({ status: 'unavailable', checkedAt: Date.now() }))
  }, [isStale, setNlmHealth])

  return (
    <div className="border-b bg-muted/40 px-6 py-2 flex flex-col gap-1 shrink-0">
      {/* Health status banner — renders only when unavailable */}
      <NlmUnavailableBanner status={nlmHealth.status} />

      <div className="flex items-center gap-3">
        <Badge variant="secondary" className="text-xs">
          {selectedDatasets.length} dataset{selectedDatasets.length !== 1 ? 's' : ''} selected
        </Badge>
        {isAtLimit && (
          <span className="text-xs text-muted-foreground">
            Maximum {MAX_SELECTED_DATASETS} datasets selected
          </span>
        )}
        <div className="ml-auto flex items-center gap-2">
          <NotebookCreatorModal
            selectedDatasets={selectedDatasets}
            nlmUnavailable={nlmHealth.status !== 'ok' && nlmHealth.status !== 'unknown'}
          />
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
    </div>
  )
}
