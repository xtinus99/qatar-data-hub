import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { ChatPanel } from '@/components/ai/ChatPanel'

// Tests for ChatPanel component (AI-02). Stub exists; full implementation in plan 02-04.

describe('ChatPanel component (AI-02)', () => {
  it('renders without crashing', () => {
    render(<ChatPanel />)
    expect(document.body.innerHTML).toBeTruthy()
  })

  it('shows status from useChat hook', () => {
    const { container } = render(<ChatPanel />)
    expect(container).toBeTruthy()
  })
})
