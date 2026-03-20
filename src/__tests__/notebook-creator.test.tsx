import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement } from 'react'

// RED: NotebookCreatorModal does not exist until Plan 04
describe('NotebookCreatorModal', () => {
  it('renders Create Notebook button when datasets are selected', async () => {
    const { NotebookCreatorModal } = await import('@/components/notebook/NotebookCreatorModal')
    const qc = new QueryClient()
    render(
      createElement(QueryClientProvider, { client: qc },
        createElement(NotebookCreatorModal, { selectedDatasets: ['ds-1', 'ds-2'] })
      )
    )
    expect(screen.getByRole('button', { name: /create notebook/i })).toBeInTheDocument()
  })

  it('shows disabled state when nlmHealth is unavailable', async () => {
    const { NotebookCreatorModal } = await import('@/components/notebook/NotebookCreatorModal')
    const qc = new QueryClient()
    render(
      createElement(QueryClientProvider, { client: qc },
        createElement(NotebookCreatorModal, { selectedDatasets: ['ds-1'], nlmUnavailable: true })
      )
    )
    const button = screen.getByRole('button', { name: /create notebook/i })
    expect(button).toBeDisabled()
  })
})
