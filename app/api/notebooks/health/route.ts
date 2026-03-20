import { checkHealth } from '@/lib/nlm/sidecar-client'

export const runtime = 'nodejs'
export const maxDuration = 10

export async function GET() {
  const result = await checkHealth()

  // Add 5-minute cache header so browser doesn't hammer the sidecar
  return Response.json(result, {
    status: 200,
    headers: {
      'Cache-Control': 'public, max-age=300, stale-while-revalidate=60',
    },
  })
}
