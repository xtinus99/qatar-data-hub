'use client'
import { useState, useRef, useEffect } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { useDatasetStore } from '@/lib/store'
import { useQueries } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { MessageList } from './MessageList'
import { ContextBadge } from './ContextBadge'
import { SuggestedQuestions } from './SuggestedQuestions'
import { rowLimitForDatasetCount } from '@/lib/claude/sampling'
import type { OdsDataset } from '@/lib/ods/types'
import type { DatasetContext } from '@/lib/claude/context'

export function ChatPanel() {
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const selectedDatasets = useDatasetStore((s) => s.selectedDatasets)
  const selectedDatasetId = useDatasetStore((s) => s.selectedDatasetId)

  // Use selectedDatasets[] if populated; fall back to selectedDatasetId for single-select compat
  const idsToLoad = selectedDatasets.length > 0
    ? selectedDatasets
    : selectedDatasetId ? [selectedDatasetId] : []

  const datasetResults = useQueries({
    queries: idsToLoad.map((id) => ({
      queryKey: ['dataset', id],
      queryFn: (): Promise<OdsDataset> =>
        fetch(`/api/datasets/${id}`).then((r) => r.json()),
      enabled: !!id,
    })),
  })
  const datasets = datasetResults.map((r) => r.data).filter(Boolean) as OdsDataset[]

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
  })

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const buildContext = (): DatasetContext => {
    if (!datasets.length) return { datasets: [] }
    const rowLimit = rowLimitForDatasetCount(datasets.length)
    return {
      datasets: datasets.map((ds) => ({
        id: ds.dataset_id,
        title: ds.metas.default.title,
        description: ds.metas.default.description,
        fields: ds.fields.map((f) => ({
          name: f.name,
          label: f.label,
          type: f.type,
        })),
        sampleRecords: [],   // populated server-side via /api/chat route
        totalRecords: ds.metas.default.records_count,
      })),
    }
    // Note: rowLimit used for documentation — /api/chat applies sampling server-side
    void rowLimit
  }

  const handleSend = (text: string) => {
    if (!text.trim() || status === 'streaming' || status === 'submitted') return
    sendMessage({ text }, { body: { datasetContext: buildContext() } })
    setInput('')
  }

  const isStreaming = status === 'streaming' || status === 'submitted'

  return (
    <div className="flex flex-col h-full border-l bg-background">
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2 border-b shrink-0">
        <span className="text-sm font-medium">AI Chat</span>
        <ContextBadge />
      </div>

      {/* Messages */}
      <MessageList messages={messages} />

      {/* Suggested questions (show when no messages yet) */}
      {messages.length === 0 && datasets.length > 0 && (
        <SuggestedQuestions
          fields={datasets[0]!.fields}
          onSelect={(q) => handleSend(q)}
        />
      )}

      {/* Input */}
      <div className="px-3 py-2 border-t shrink-0">
        {isStreaming && (
          <p className="text-xs text-muted-foreground mb-1">Claude is thinking...</p>
        )}
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend(input)
              }
            }}
            placeholder="Ask about selected dataset(s)..."
            disabled={isStreaming}
            className="flex-1 text-sm"
          />
          <Button
            size="sm"
            onClick={() => handleSend(input)}
            disabled={isStreaming || !input.trim()}
          >
            Send
          </Button>
        </div>
      </div>

      <div ref={bottomRef} />
    </div>
  )
}
