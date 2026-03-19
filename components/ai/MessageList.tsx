'use client'
import type { UIMessage } from 'ai'
import { ChartRenderer } from '@/components/charts/ChartRenderer'
import type { ChartConfig } from '@/components/charts/ChartRenderer'

interface MessageListProps {
  messages: UIMessage[]
}

/**
 * Try to parse a chart config JSON block from message text.
 * Claude returns chart data as a fenced JSON block when asked to generate a chart.
 * Returns null if text is not a chart config or fails validation.
 */
function tryParseChartJson(text: string): ChartConfig | null {
  // Match a JSON code block: ```json ... ``` or bare JSON object with chartType
  const jsonMatch = text.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/) ??
                   text.match(/(\{"chartType"[\s\S]*?\})/)
  if (!jsonMatch) return null

  try {
    const parsed = JSON.parse(jsonMatch[1] ?? '')
    // Minimal validation: must have chartType, xField, yField, data
    if (
      ['bar', 'line', 'pie'].includes(parsed.chartType) &&
      typeof parsed.xField === 'string' &&
      typeof parsed.yField === 'string' &&
      Array.isArray(parsed.data)
    ) {
      return parsed as ChartConfig
    }
    return null
  } catch {
    return null
  }
}

export function MessageList({ messages }: MessageListProps) {
  if (!messages.length) {
    return <div className="flex-1" />
  }

  return (
    <div className="flex-1 overflow-y-auto px-3 py-2 space-y-4">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          <div
            className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
              message.role === 'user'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-foreground'
            }`}
          >
            {/* AI SDK v6: messages use message.parts — NOT message.content */}
            {message.parts?.map((part, i) => {
              if (part.type !== 'text') return null
              const chartData = tryParseChartJson(part.text)
              if (chartData) {
                return <ChartRenderer key={i} config={chartData} />
              }
              return (
                <p key={i} className="whitespace-pre-wrap">
                  {part.text}
                </p>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
