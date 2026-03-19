// Stub — full implementation in plan 02-02
// Exports the required runtime and maxDuration constants for INFRA-02 compliance.

export const runtime = 'nodejs'
export const maxDuration = 120

export async function POST(_req: Request): Promise<Response> {
  // TODO: Implement dataset summarization in plan 02-02
  return new Response('Not implemented', { status: 501 })
}
