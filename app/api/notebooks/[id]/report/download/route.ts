import { downloadReport } from '@/lib/nlm/sidecar-client'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const url = new URL(request.url)
  const jobId = url.searchParams.get('job_id') ?? ''

  if (!jobId) {
    return Response.json(
      { error: 'missing_param', message: 'job_id query parameter required' },
      { status: 400 }
    )
  }

  const result = await downloadReport(id, jobId)

  if ('error' in result && result.error === 'nlm_disabled') {
    return Response.json(result, { status: 503 })
  }
  if ('error' in result && result.error === 'not_ready') {
    return Response.json(result, { status: 202 })
  }
  if ('error' in result) {
    return Response.json(result, { status: 500 })
  }

  return Response.json(result, { status: 200 })
}
