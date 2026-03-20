import { createNotebook } from '@/lib/nlm/sidecar-client'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(request: Request) {
  const body = await request.json()
  const result = await createNotebook(body)

  // sidecar-client returns nlm_disabled error when NLM_SIDECAR_URL unset
  if ('error' in result && result.error === 'nlm_disabled') {
    return Response.json(result, { status: 503 })
  }

  // Forward the sidecar's 202 status with the job_id
  return Response.json(result, { status: 202 })
}
