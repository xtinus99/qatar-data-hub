import { getNotebookStatus } from '@/lib/nlm/sidecar-client'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const result = await getNotebookStatus(id)

  if ('error' in result && result.error === 'nlm_disabled') {
    return Response.json(result, { status: 503 })
  }
  if ('error' in result && result.error === 'not_found') {
    return Response.json(result, { status: 404 })
  }

  return Response.json(result, { status: 200 })
}
