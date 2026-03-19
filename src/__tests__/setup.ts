import '@testing-library/jest-dom'
import { vi } from 'vitest'

// jsdom does not implement scrollIntoView — mock it globally
window.HTMLElement.prototype.scrollIntoView = vi.fn()

// Mock next/cache so 'use cache' and cacheLife() don't throw in vitest
vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
  unstable_cache: vi.fn((fn: (...args: unknown[]) => unknown) => fn),
}))

// Mock 'ai' package — prevents real Anthropic API calls in tests
vi.mock('ai', async (importOriginal) => {
  const actual = await importOriginal<typeof import('ai')>()
  return {
    ...actual,
    streamText: vi.fn(() => ({
      toUIMessageStreamResponse: vi.fn(() => new Response('mock stream', {
        headers: { 'Content-Type': 'text/event-stream' },
      })),
    })),
    generateText: vi.fn(() => Promise.resolve({
      text: 'mock text response',
      output: {
        chartType: 'bar',
        title: 'Test Chart',
        xField: 'category',
        yField: 'count',
        data: [{ category: 'A', count: 10 }],
      },
    })),
    convertToModelMessages: vi.fn((msgs: unknown[]) => Promise.resolve(msgs)),
  }
})

// Mock '@ai-sdk/anthropic' — prevents real provider initialization
vi.mock('@ai-sdk/anthropic', () => ({
  anthropic: vi.fn(() => ({ modelId: 'mock-model' })),
}))

// Mock '@ai-sdk/react' — prevents useChat from making real HTTP requests
vi.mock('@ai-sdk/react', () => ({
  useChat: vi.fn(() => ({
    messages: [],
    sendMessage: vi.fn(),
    status: 'ready' as const,
  })),
}))

