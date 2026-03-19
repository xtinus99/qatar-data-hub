import { anthropic as createAnthropic } from '@ai-sdk/anthropic'

// ANTHROPIC_API_KEY env var is read automatically by @ai-sdk/anthropic
export const anthropicClient = createAnthropic

// Model constants — use haiku for summaries (cheaper), sonnet for chat/charts (smarter)
export const CHAT_MODEL = 'claude-sonnet-4-5'
export const SUMMARY_MODEL = 'claude-haiku-4-5'
export const CHART_MODEL = 'claude-sonnet-4-5'
