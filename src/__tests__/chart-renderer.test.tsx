import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ChartRenderer } from '@/components/charts/ChartRenderer'

// Tests for ChartRenderer component (AI-03). Stub exists; full implementation in plan 02-03.

describe('ChartRenderer (AI-03)', () => {
  it('renders fallback when no config provided', () => {
    render(<ChartRenderer config={null as never} />)
    expect(screen.getByText(/could not generate chart/i)).toBeTruthy()
  })

  it('renders without crashing for a bar chart config', () => {
    const config = {
      chartType: 'bar' as const,
      title: 'Test Bar',
      xField: 'category',
      yField: 'count',
      data: [{ category: 'A', count: 5 }],
    }
    render(<ChartRenderer config={config} />)
    expect(document.body.innerHTML).toBeTruthy()
  })
})
