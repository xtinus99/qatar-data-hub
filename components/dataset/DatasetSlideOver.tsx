'use client'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDatasetStore } from '@/lib/store'
import { useQuery } from '@tanstack/react-query'
import { DatasetOverview } from './DatasetOverview'
import { DatasetRecordTable } from './DatasetRecordTable'
import { DatasetSummary } from '@/components/ai/DatasetSummary'
import { Skeleton } from '@/components/ui/skeleton'
import type { OdsDataset } from '@/lib/ods/types'

export function DatasetSlideOver() {
  const { selectedDatasetId, isSlideOverOpen, closeSlideOver } = useDatasetStore()

  const { data: dataset, isPending } = useQuery<OdsDataset>({
    queryKey: ['dataset', selectedDatasetId],
    queryFn: () =>
      fetch(`/api/datasets/${selectedDatasetId}`).then((r) => r.json()),
    enabled: !!selectedDatasetId,
  })

  return (
    <Sheet open={isSlideOverOpen} onOpenChange={(open) => !open && closeSlideOver()}>
      <SheetContent side="right" className="w-[90vw] sm:w-[600px] lg:w-[900px] overflow-y-auto p-0">
        <SheetHeader className="px-6 pt-6 pb-4 border-b">
          {isPending ? (
            <Skeleton className="h-6 w-3/4" />
          ) : (
            <SheetTitle className="text-lg leading-snug">
              {dataset?.metas?.default?.title ?? 'Dataset'}
            </SheetTitle>
          )}
        </SheetHeader>

        <Tabs defaultValue="overview" className="px-6 pt-4">
          <TabsList className="mb-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="records">Records</TabsTrigger>
            <TabsTrigger value="ai">AI</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">
            {dataset ? <DatasetOverview dataset={dataset} /> : <Skeleton className="h-96 w-full" />}
          </TabsContent>
          <TabsContent value="records">
            {selectedDatasetId && (
              <DatasetRecordTable
                datasetId={selectedDatasetId}
                fields={dataset?.fields ?? []}
                hasRecords={dataset?.has_records ?? false}
              />
            )}
          </TabsContent>
          <TabsContent value="ai">
            {selectedDatasetId ? (
              <DatasetSummary datasetId={selectedDatasetId} />
            ) : (
              <p className="text-sm text-muted-foreground py-4">
                Open a dataset to see its AI summary.
              </p>
            )}
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  )
}
