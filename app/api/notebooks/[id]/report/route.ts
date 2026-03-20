import { createReport } from '@/lib/nlm/sidecar-client'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const result = await createReport(id)

  if ('error' in result && result.error === 'nlm_disabled') {
    return Response.json(result, { status: 503 })
  }

  return Response.json(result, { status: 202 })
}
