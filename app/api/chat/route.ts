import { streamText, UIMessage, convertToModelMessages } from 'ai'
import { NextRequest } from 'next/server'
import { anthropicClient, CHAT_MODEL } from '@/lib/claude/client'
import { buildSystemPrompt } from '@/lib/claude/context'
import type { DatasetContext } from '@/lib/claude/context'

export const runtime = 'nodejs'
export const maxDuration = 120

// Sliding window: keep only the last N message turns to bound token cost.
// System prompt + dataset context stay constant; only conversation history is trimmed.
const SLIDING_WINDOW_SIZE = 5

async function getRateLimiter() {
  // Rate limiting is optional — if Vercel KV is not provisioned, skip gracefully.
  // This prevents 500 errors in development and unprovisioned deployments.
  try {
    const { default: kv } = await import('@vercel/kv')
    const { Ratelimit } = await import('@upstash/ratelimit')
    return new Ratelimit({
      redis: kv,
      limiter: Ratelimit.fixedWindow(20, '60 s'),
    })
  } catch {
    return null
  }
}

export async function POST(req: NextRequest) {
  // Per-IP rate limiting (graceful: skipped if KV not configured)
  try {
    const ratelimit = await getRateLimiter()
    if (ratelimit) {
      const ip = req.headers.get('x-forwarded-for') ?? req.headers.get('x-real-ip') ?? 'anonymous'
      const { success } = await ratelimit.limit(ip)
      if (!success) {
        return new Response('Rate limit exceeded. Please wait before sending another message.', {
          status: 429,
        })
      }
    }
  } catch {
    // KV misconfiguration: log and continue without rate limiting
    console.warn('[/api/chat] Rate limiting unavailable — KV not configured')
  }

  const body = await req.json() as {
    messages: UIMessage[]
    datasetContext: DatasetContext
  }

  const { messages, datasetContext } = body

  // Sliding window: trim to last SLIDING_WINDOW_SIZE messages to bound accumulated context
  const windowedMessages = messages.slice(-SLIDING_WINDOW_SIZE)

  // CRITICAL: convertToModelMessages is async in AI SDK v6 — must be awaited
  const modelMessages = await convertToModelMessages(windowedMessages)

  const result = streamText({
    model: anthropicClient(CHAT_MODEL),
    system: buildSystemPrompt(datasetContext),
    messages: modelMessages,
    maxOutputTokens: 2048,
  })

  return result.toUIMessageStreamResponse()
}
