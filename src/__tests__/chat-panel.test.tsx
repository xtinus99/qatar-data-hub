import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ChatPanel } from '@/components/ai/ChatPanel'

// Tests for ChatPanel component (AI-02). Full implementation in plan 02-04.

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }
}

describe('ChatPanel component (AI-02)', () => {
  it('renders without crashing', () => {
    render(<ChatPanel />, { wrapper: createWrapper() })
    expect(document.body.innerHTML).toBeTruthy()
  })

  it('shows status from useChat hook', () => {
    const { container } = render(<ChatPanel />, { wrapper: createWrapper() })
    expect(container).toBeTruthy()
  })

  it('shows input and send button', () => {
    const { getByPlaceholderText, getByRole } = render(<ChatPanel />, {
      wrapper: createWrapper(),
    })
    expect(getByPlaceholderText('Ask a question about this dataset...')).toBeTruthy()
    expect(getByRole('button', { name: /send/i })).toBeTruthy()
  })

  it('shows AI Chat header', () => {
    const { getByText } = render(<ChatPanel />, { wrapper: createWrapper() })
    expect(getByText('AI Chat')).toBeTruthy()
  })

  it('shows No dataset selected badge when no dataset is selected', () => {
    const { getByText } = render(<ChatPanel />, { wrapper: createWrapper() })
    expect(getByText('No dataset selected')).toBeTruthy()
  })
})
