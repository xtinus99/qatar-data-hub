'use client'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { useNotebookJob, useReportJob } from '@/hooks/useNotebookJob'
import { useDatasetStore } from '@/lib/store'
import { formatDatasetAsSource } from '@/lib/nlm/format-source'
import { NotebookStatusBadge } from './NotebookStatusBadge'
import { NotebookSuccessCard } from './NotebookSuccessCard'
import { ReportModal } from './ReportModal'

type WizardState = 'idle' | 'confirm' | 'creating' | 'success' | 'error'

interface NotebookCreatorModalProps {
  selectedDatasets: string[]
  nlmUnavailable?: boolean
}

export function NotebookCreatorModal({ selectedDatasets, nlmUnavailable }: NotebookCreatorModalProps) {
  const [wizardState, setWizardState] = useState<WizardState>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [reportModalOpen, setReportModalOpen] = useState(false)

  const { activeNotebookJobId, setActiveNotebookJobId, activeReportJobId, setActiveReportJobId } = useDatasetStore()
  const jobQuery = useNotebookJob(activeNotebookJobId)
  const job = jobQuery.data

  const reportJobQuery = useReportJob(job?.notebook_id ?? null, activeReportJobId)

  const { data: reportDownload } = useQuery({
    queryKey: ['report-download', job?.notebook_id, activeReportJobId],
    queryFn: async () => {
      const res = await fetch(`/api/notebooks/${job?.notebook_id}/report/download?job_id=${activeReportJobId}`)
      return res.json() as Promise<{ markdown: string }>
    },
    enabled: !!job?.notebook_id && !!activeReportJobId && reportJobQuery.data?.status === 'complete',
  })

  // Transition to success/error when job completes
  if (wizardState === 'creating' && job) {
    if (job.status === 'complete') setWizardState('success')
    if (job.status === 'error') {
      setErrorMessage(job.error ?? 'Notebook creation failed')
      setWizardState('error')
    }
  }

  async function handleConfirm() {
    setWizardState('creating')
    try {
      const notebookTitle = `Qatar Datasets — ${new Date().toLocaleDateString()}`

      // Fetch dataset details for each selected dataset in parallel
      const datasetDetails = await Promise.all(
        selectedDatasets.map(async (id) => {
          const res = await fetch(`/api/datasets/${id}`)
          if (!res.ok) return null
          return res.json()
        })
      )

      // Format each dataset as a source text (capped at 10KB by formatDatasetAsSource)
      const dataset_texts = datasetDetails
        .filter(Boolean)
        .map((dataset) => ({
          id: dataset.dataset_id ?? dataset.datasetid ?? dataset.id ?? 'unknown',
          title: dataset.metas?.default?.title ?? dataset.title ?? 'Dataset',
          text: formatDatasetAsSource({
            title: dataset.metas?.default?.title ?? dataset.title ?? 'Dataset',
            description: dataset.metas?.default?.description ?? '',
            fields: dataset.fields ?? [],
            records: dataset.records ?? [],
          }),
        }))

      const res = await fetch('/api/notebooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dataset_ids: selectedDatasets,
          dataset_texts,
          notebook_title: notebookTitle,
        }),
      })
      const data = await res.json()
      if (res.status === 503) {
        setErrorMessage(data.message ?? 'NotebookLM is unavailable')
        setWizardState('error')
        return
      }
      if (!data.job_id) {
        setErrorMessage('Unexpected response from server')
        setWizardState('error')
        return
      }
      setActiveNotebookJobId(data.job_id)
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Network error')
      setWizardState('error')
    }
  }

  function handleRetry() {
    setWizardState('idle')
    setErrorMessage(null)
    setActiveNotebookJobId(null)
    setActiveReportJobId(null)
  }

  const isOpen = wizardState !== 'idle'

  return (
    <>
      <Button
        size="sm"
        className="text-xs h-7"
        disabled={!!nlmUnavailable}
        title={nlmUnavailable ? 'NotebookLM is currently unavailable' : undefined}
        onClick={() => setWizardState('confirm')}
      >
        Create Notebook
      </Button>

      <Dialog open={isOpen} onOpenChange={(open) => { if (!open) handleRetry() }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create NotebookLM Notebook</DialogTitle>
          </DialogHeader>

          {wizardState === 'confirm' && (
            <>
              <p className="text-sm text-muted-foreground">
                Create a notebook from {selectedDatasets.length} selected dataset{selectedDatasets.length !== 1 ? 's' : ''}.
              </p>
              <DialogFooter>
                <Button variant="outline" onClick={() => setWizardState('idle')}>Cancel</Button>
                <Button onClick={handleConfirm}>Confirm</Button>
              </DialogFooter>
            </>
          )}

          {wizardState === 'creating' && (
            <div className="py-4">
              <NotebookStatusBadge
                status={job?.status ?? 'pending'}
                sourceCount={job?.source_count ?? 0}
              />
              <p className="text-xs text-muted-foreground mt-3">
                Estimated time: 15-30 seconds
              </p>
            </div>
          )}

          {wizardState === 'success' && job?.status === 'complete' && (
            <>
              <NotebookSuccessCard
                notebookTitle={job.notebook_title ?? 'Qatar Notebook'}
                sourceCount={job.source_count}
                notebookUrl={job.notebook_url ?? 'https://notebooklm.google.com'}
                onGenerateReport={async () => {
                  const res = await fetch(`/api/notebooks/${job.notebook_id}/report`, { method: 'POST' })
                  const data = await res.json()
                  if (data.job_id) {
                    setActiveReportJobId(data.job_id)
                    setReportModalOpen(true)
                  }
                }}
                reportJobStatus={reportJobQuery.data?.status ?? 'idle'}
              />
              <ReportModal
                open={reportModalOpen}
                onClose={() => setReportModalOpen(false)}
                notebookId={job.notebook_id ?? ''}
                reportMarkdown={reportDownload?.markdown ?? null}
                status={reportJobQuery.data?.status ?? 'idle'}
              />
            </>
          )}

          {wizardState === 'error' && (
            <div className="py-4 flex flex-col gap-3">
              <p className="text-sm text-destructive">{errorMessage}</p>
              <Button variant="outline" size="sm" onClick={handleRetry}>Retry</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
