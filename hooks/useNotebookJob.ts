'use client'
import { useQuery } from '@tanstack/react-query'
import type { NotebookJobResult, ReportJobResult } from '@/lib/nlm/sidecar-client'

export function useNotebookJob(jobId: string | null) {
  return useQuery<NotebookJobResult>({
    queryKey: ['notebook-job', jobId],
    queryFn: async () => {
      const res = await fetch(`/api/notebooks/${jobId}/status`)
      if (!res.ok) throw new Error('Failed to fetch notebook job status')
      return res.json()
    },
    enabled: !!jobId,
    refetchInterval: (query) => {
      const status = query.state.data?.status
      if (status === 'complete' || status === 'error') return false
      return 3000
    },
  })
}

export function useReportJob(notebookId: string | null, reportJobId: string | null) {
  return useQuery<ReportJobResult>({
    queryKey: ['report-job', notebookId, reportJobId],
    queryFn: async () => {
      const res = await fetch(`/api/notebooks/${notebookId}/report/status?job_id=${reportJobId}`)
      if (!res.ok) throw new Error('Failed to fetch report job status')
      return res.json()
    },
    enabled: !!notebookId && !!reportJobId,
    refetchInterval: (query) => {
      const status = query.state.data?.status
      if (status === 'complete' || status === 'error') return false
      return 3000
    },
  })
}
