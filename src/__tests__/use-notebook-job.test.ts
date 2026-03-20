import { describe, it, expect, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement } from 'react'

function makeWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  })
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children)
}

describe('useNotebookJob', () => {
  it('returns null data when jobId is null', () => {
    // RED: import will fail until hooks/useNotebookJob.ts is created in Plan 04
    const { useNotebookJob } = require('@/hooks/useNotebookJob')
    const { result } = renderHook(() => useNotebookJob(null), { wrapper: makeWrapper() })
    expect(result.current.data).toBeUndefined()
  })

  it('polls until status is complete', async () => {
    let callCount = 0
    vi.stubGlobal('fetch', vi.fn().mockImplementation(() => {
      callCount++
      const status = callCount < 2 ? 'running' : 'complete'
      return Promise.resolve(new Response(JSON.stringify({
        job_id: 'job-123', status, notebook_id: 'nb-abc', notebook_url: null, source_count: 1, error: null
      }), { status: 200 }))
    }))
    const { useNotebookJob } = require('@/hooks/useNotebookJob')
    const { result } = renderHook(() => useNotebookJob('job-123'), { wrapper: makeWrapper() })
    await waitFor(() => expect(result.current.data?.status).toBe('complete'), { timeout: 10000 })
    expect(callCount).toBeGreaterThanOrEqual(2)
  })
})
