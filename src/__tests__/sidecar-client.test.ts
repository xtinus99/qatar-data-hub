import { describe, it, expect, vi, beforeEach } from 'vitest'

describe('sidecar-client — NLM_SIDECAR_URL unset', () => {
  beforeEach(() => {
    vi.stubEnv('NLM_SIDECAR_URL', '')
  })

  it('checkHealth returns nlm_disabled when env unset', async () => {
    const { checkHealth } = await import('@/lib/nlm/sidecar-client')
    const result = await checkHealth()
    expect(result).toMatchObject({ error: 'nlm_disabled' })
  })

  it('createNotebook returns nlm_disabled when env unset', async () => {
    const { createNotebook } = await import('@/lib/nlm/sidecar-client')
    const result = await createNotebook({ dataset_ids: [], dataset_texts: [], notebook_title: 'test' })
    expect(result).toMatchObject({ error: 'nlm_disabled' })
  })
})
