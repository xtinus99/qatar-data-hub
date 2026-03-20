'use client'
import type { NlmHealth } from '@/lib/store'

interface NlmUnavailableBannerProps {
  status: NlmHealth['status']
}

export function NlmUnavailableBanner({ status }: NlmUnavailableBannerProps) {
  if (status === 'ok' || status === 'unknown') return null

  const message = status === 'auth_expired'
    ? 'NotebookLM session expired — contact admin to re-authenticate'
    : 'NotebookLM is currently unavailable'

  return (
    <div
      role="alert"
      className="flex items-center gap-2 rounded-md border border-yellow-400 bg-yellow-50 px-4 py-2 text-sm text-yellow-800"
    >
      <span className="h-2 w-2 rounded-full bg-yellow-500 shrink-0" aria-hidden />
      {message}
    </div>
  )
}
