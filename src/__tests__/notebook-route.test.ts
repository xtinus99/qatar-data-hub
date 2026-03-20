import { describe, it, expect, vi, beforeEach } from 'vitest'

// These imports will fail (RED) until app/api/notebooks/route.ts is created in Plan 03
describe('POST /api/notebooks', () => {
  beforeEach(() => {
    vi.stubEnv('NLM_SIDECAR_URL', '')
  })

  it('returns 503 when NLM_SIDECAR_URL is not set', async () => {
    const { POST } = await import('@/app/api/notebooks/route')
    const req = new Request('http://localhost/api/notebooks', {
      method: 'POST',
      body: JSON.stringify({ dataset_ids: ['d1'], dataset_texts: [], notebook_title: 'test' }),
      headers: { 'Content-Type': 'application/json' },
    })
    const res = await POST(req)
    expect(res.status).toBe(503)
    const body = await res.json()
    expect(body.error).toBe('nlm_disabled')
  })

  it('returns 202 with job_id when sidecar is configured', async () => {
    vi.stubEnv('NLM_SIDECAR_URL', 'http://sidecar.test')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ job_id: 'job-123' }), { status: 202 })
    ))
    const { POST } = await import('@/app/api/notebooks/route')
    const req = new Request('http://localhost/api/notebooks', {
      method: 'POST',
      body: JSON.stringify({ dataset_ids: ['d1'], dataset_texts: [], notebook_title: 'test' }),
      headers: { 'Content-Type': 'application/json' },
    })
    const res = await POST(req)
    expect(res.status).toBe(202)
    const body = await res.json()
    expect(body).toHaveProperty('job_id')
  })
})

describe('GET /api/notebooks/:id/status', () => {
  it('proxies status response from sidecar', async () => {
    vi.stubEnv('NLM_SIDECAR_URL', 'http://sidecar.test')
    const mockStatus = { job_id: 'job-123', status: 'complete', notebook_id: 'nb-abc', notebook_url: 'https://notebooklm.google.com/notebook/nb-abc', source_count: 2, error: null }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify(mockStatus), { status: 200 })
    ))
    const { GET } = await import('@/app/api/notebooks/[id]/route')
    const req = new Request('http://localhost/api/notebooks/job-123')
    const res = await GET(req, { params: Promise.resolve({ id: 'job-123' }) })
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.status).toBe('complete')
    expect(body.notebook_url).toContain('notebooklm.google.com')
  })
})
