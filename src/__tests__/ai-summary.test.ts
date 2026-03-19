import { describe, it, expect } from 'vitest'

// Tests for /api/summarize route. Implementation in plan 02-02.

describe('POST /api/summarize (AI-01, INFRA-02)', () => {
  it('exports runtime = "nodejs"', async () => {
    const route = await import('@/app/api/summarize/route')
    expect(route.runtime).toBe('nodejs')
  })

  it('exports maxDuration = 120', async () => {
    const route = await import('@/app/api/summarize/route')
    expect(route.maxDuration).toBe(120)
  })

  it('POST with a datasetId returns a response (not 500)', async () => {
    const { POST } = await import('@/app/api/summarize/route')
    const req = new Request('http://localhost/api/summarize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ datasetId: 'test-dataset-id' }),
    })
    const res = await POST(req as never)
    expect(res.status).not.toBe(500)
  })
})
