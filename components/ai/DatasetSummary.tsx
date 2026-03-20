'use client'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { useDatasetSummary } from '@/hooks/useDatasetSummary'

interface DatasetSummaryProps {
  datasetId: string
}

export function DatasetSummary({ datasetId }: DatasetSummaryProps) {
  const { summaryText, isLoading, isStreaming, regenerate } = useDatasetSummary(datasetId)

  if (isLoading && !summaryText) {
    return (
      <div className="space-y-4 py-2">
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 py-2">
      {summaryText ? (
        <>
          {/* Render markdown-like content as plain text with whitespace preserved */}
          <div className="text-sm leading-relaxed whitespace-pre-wrap text-foreground">
            {summaryText}
            {isStreaming && (
              <span className="inline-block w-1 h-4 bg-foreground ml-0.5 animate-pulse" />
            )}
          </div>
          {!isStreaming && (
            <Button
              variant="outline"
              size="sm"
              onClick={regenerate}
              className="text-xs"
            >
              Regenerate
            </Button>
          )}
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          No summary available. Click Regenerate to generate one.
        </p>
      )}
    </div>
  )
}
