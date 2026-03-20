// lib/nlm/sidecar-client.ts
export interface NotebookJobResult {
  job_id: string
  status: 'pending' | 'running' | 'complete' | 'error'
  notebook_id: string | null
  notebook_title: string | null
  notebook_url: string | null
  source_count: number
  error: string | null
}

export interface ReportJobResult {
  job_id: string
  notebook_id: string
  status: 'pending' | 'running' | 'complete' | 'error'
  error: string | null
}

export interface SidecarHealth {
  status: 'ok' | string
  nlm_authenticated: boolean
}

export interface SidecarError {
  error: string
  message: string
}

const DISABLED_RESPONSE: SidecarError = {
  error: 'nlm_disabled',
  message: 'NotebookLM sidecar not configured',
}

function getSidecarUrl(): string | null {
  return process.env.NLM_SIDECAR_URL ?? null
}

export async function checkHealth(): Promise<SidecarHealth | SidecarError> {
  const url = getSidecarUrl()
  if (!url) return DISABLED_RESPONSE
  const res = await fetch(`${url}/health`)
  return res.json()
}

export async function createNotebook(body: {
  dataset_ids: string[]
  dataset_texts: Array<{ id: string; title: string; text: string }>
  notebook_title: string
}): Promise<{ job_id: string } | SidecarError> {
  const url = getSidecarUrl()
  if (!url) return DISABLED_RESPONSE
  const res = await fetch(`${url}/notebooks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return res.json()
}

export async function getNotebookStatus(jobId: string): Promise<NotebookJobResult | SidecarError> {
  const url = getSidecarUrl()
  if (!url) return DISABLED_RESPONSE
  const res = await fetch(`${url}/notebooks/${jobId}/status`)
  return res.json()
}

export async function createReport(notebookId: string): Promise<{ job_id: string } | SidecarError> {
  const url = getSidecarUrl()
  if (!url) return DISABLED_RESPONSE
  const res = await fetch(`${url}/notebooks/${notebookId}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  })
  return res.json()
}

export async function getReportStatus(notebookId: string, jobId: string): Promise<ReportJobResult | SidecarError> {
  const url = getSidecarUrl()
  if (!url) return DISABLED_RESPONSE
  const res = await fetch(`${url}/notebooks/${notebookId}/report/status?job_id=${jobId}`)
  return res.json()
}

export async function downloadReport(notebookId: string, jobId: string): Promise<{ markdown: string } | SidecarError> {
  const url = getSidecarUrl()
  if (!url) return DISABLED_RESPONSE
  const res = await fetch(`${url}/notebooks/${notebookId}/report/download?job_id=${jobId}`)
  return res.json()
}
