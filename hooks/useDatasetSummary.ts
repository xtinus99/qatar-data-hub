'use client'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { useEffect, useRef } from 'react'

interface UseDatasetSummaryReturn {
  summaryText: string
  isLoading: boolean
  isStreaming: boolean
  regenerate: () => void
}

/**
 * Fetches a streaming summary for a dataset.
 * Uses a separate useChat instance (not the main chat panel) with /api/summarize.
 * Caches the last summary text in session storage per datasetId to avoid re-fetching on tab switch.
 */
export function useDatasetSummary(datasetId: string): UseDatasetSummaryReturn {
  const sessionKey = `summary:${datasetId}`
  const hasFetched = useRef(false)

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: '/api/summarize' }),
    id: `summary-${datasetId}`,  // isolates this chat instance from the main chat panel
  })

  // Extract the latest assistant message text
  const lastAssistantMessage = [...messages].reverse().find((m) => m.role === 'assistant')
  const summaryText = lastAssistantMessage?.parts
    ?.filter((p) => p.type === 'text')
    .map((p) => (p as { type: 'text'; text: string }).text)
    .join('') ?? ''

  const isLoading = status === 'submitted'
  const isStreaming = status === 'streaming'
  const isIdle = status === 'ready'

  // Cache completed summary to sessionStorage
  useEffect(() => {
    if (isIdle && summaryText && datasetId) {
      try {
        sessionStorage.setItem(sessionKey, summaryText)
      } catch {
        // sessionStorage unavailable (SSR or private browsing) — ignore
      }
    }
  }, [isIdle, summaryText, datasetId, sessionKey])

  // Auto-fetch on first mount if no cached summary
  useEffect(() => {
    if (hasFetched.current || !datasetId) return
    const cached = (() => {
      try { return sessionStorage.getItem(sessionKey) } catch { return null }
    })()
    if (cached) return  // Use cache — no fetch needed
    hasFetched.current = true
    sendMessage({ text: 'summarize' }, { body: { datasetId } })
  }, [datasetId, sendMessage, sessionKey])

  const regenerate = () => {
    try { sessionStorage.removeItem(sessionKey) } catch { /* ignore */ }
    hasFetched.current = false
    sendMessage({ text: 'summarize' }, { body: { datasetId } })
  }

  // If we have a cached value and no streaming, use the cache
  const cachedText = (() => {
    if (summaryText) return summaryText
    try { return sessionStorage.getItem(sessionKey) ?? '' } catch { return '' }
  })()

  return {
    summaryText: cachedText,
    isLoading,
    isStreaming,
    regenerate,
  }
}
