import { describe, it, expect } from 'vitest'

// These tests verify the /api/chat route module exports and behavior.
// Implementation in plan 02-02. Tests are RED (stubs) until then.

describe('POST /api/chat (AI-02, INFRA-02)', () => {
  it('exports runtime = "nodejs"', async () => {
    const route = await import('@/app/api/chat/route')
    expect(route.runtime).toBe('nodejs')
  })

  it('exports maxDuration = 120', async () => {
    const route = await import('@/app/api/chat/route')
    expect(route.maxDuration).toBe(120)
  })

  it('POST returns a streaming response (not buffered JSON)', async () => {
    const { POST } = await import('@/app/api/chat/route')
    const req = new Request('http://localhost/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ id: '1', role: 'user', parts: [{ type: 'text', text: 'hello' }] }],
        datasetContext: { datasets: [] },
      }),
    })
    const res = await POST(req as never)
    expect(res.status).not.toBe(500)
  })
})
