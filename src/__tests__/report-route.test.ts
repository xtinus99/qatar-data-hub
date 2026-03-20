import { describe, it, expect, vi, beforeEach } from 'vitest'

describe('POST /api/notebooks/:id/report', () => {
  it('returns 503 when NLM_SIDECAR_URL is not set', async () => {
    vi.stubEnv('NLM_SIDECAR_URL', '')
    const { POST } = await import('@/app/api/notebooks/[id]/report/route')
    const req = new Request('http://localhost/api/notebooks/nb-abc/report', { method: 'POST' })
    const res = await POST(req, { params: Promise.resolve({ id: 'nb-abc' }) })
    expect(res.status).toBe(503)
  })

  it('returns 202 with report job_id when sidecar configured', async () => {
    vi.stubEnv('NLM_SIDECAR_URL', 'http://sidecar.test')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ job_id: 'report-job-456' }), { status: 202 })
    ))
    const { POST } = await import('@/app/api/notebooks/[id]/report/route')
    const req = new Request('http://localhost/api/notebooks/nb-abc/report', { method: 'POST' })
    const res = await POST(req, { params: Promise.resolve({ id: 'nb-abc' }) })
    expect(res.status).toBe(202)
    const body = await res.json()
    expect(body).toHaveProperty('job_id')
  })
})

describe('GET /api/notebooks/:id/report/download', () => {
  it('returns markdown content when report complete', async () => {
    vi.stubEnv('NLM_SIDECAR_URL', 'http://sidecar.test')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ markdown: '# Briefing Report\n\nContent here.' }), { status: 200 })
    ))
    const { GET } = await import('@/app/api/notebooks/[id]/report/download/route')
    const req = new Request('http://localhost/api/notebooks/nb-abc/report/download?job_id=report-job-456')
    const res = await GET(req, { params: Promise.resolve({ id: 'nb-abc' }) })
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.markdown).toContain('# Briefing Report')
  })
})
