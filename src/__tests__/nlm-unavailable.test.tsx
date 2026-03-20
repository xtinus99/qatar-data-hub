import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { createElement } from 'react'

// RED: NlmUnavailableBanner does not exist until Plan 04
describe('NlmUnavailableBanner', () => {
  it('renders warning banner when status is unavailable', async () => {
    const { NlmUnavailableBanner } = await import('@/components/notebook/NlmUnavailableBanner')
    render(createElement(NlmUnavailableBanner, { status: 'unavailable' }))
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByText(/notebooklm is currently unavailable/i)).toBeInTheDocument()
  })

  it('renders auth expiry specific message', async () => {
    const { NlmUnavailableBanner } = await import('@/components/notebook/NlmUnavailableBanner')
    render(createElement(NlmUnavailableBanner, { status: 'auth_expired' }))
    expect(screen.getByText(/session expired/i)).toBeInTheDocument()
  })

  it('renders nothing when status is ok', async () => {
    const { NlmUnavailableBanner } = await import('@/components/notebook/NlmUnavailableBanner')
    const { container } = render(createElement(NlmUnavailableBanner, { status: 'ok' }))
    expect(container.firstChild).toBeNull()
  })
})
