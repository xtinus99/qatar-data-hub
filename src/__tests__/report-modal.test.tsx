import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { createElement } from 'react'

// RED: ReportModal does not exist until Plan 05
describe('ReportModal', () => {
  it('renders markdown preview when report is complete', async () => {
    const { ReportModal } = await import('@/components/notebook/ReportModal')
    render(createElement(ReportModal, {
      open: true,
      onClose: () => {},
      notebookId: 'nb-abc',
      reportMarkdown: '# Briefing\n\nContent here.',
      status: 'complete',
    }))
    expect(screen.getByText(/briefing/i)).toBeInTheDocument()
  })

  it('shows progress bar when status is running', async () => {
    const { ReportModal } = await import('@/components/notebook/ReportModal')
    render(createElement(ReportModal, {
      open: true,
      onClose: () => {},
      notebookId: 'nb-abc',
      reportMarkdown: null,
      status: 'running',
    }))
    expect(screen.getByText(/generating briefing/i)).toBeInTheDocument()
  })

  it('renders download button when report is complete', async () => {
    const { ReportModal } = await import('@/components/notebook/ReportModal')
    render(createElement(ReportModal, {
      open: true,
      onClose: () => {},
      notebookId: 'nb-abc',
      reportMarkdown: '# Briefing\n\nContent here.',
      status: 'complete',
    }))
    expect(screen.getByRole('button', { name: /download/i })).toBeInTheDocument()
  })
})
