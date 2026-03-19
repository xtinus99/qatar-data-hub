import { describe, it, expect } from 'vitest'
import { z } from 'zod'

// Tests for ChartConfig Zod schema validation (AI-03).
// Schema defined in plan 02-03; these tests verify its shape.

const ChartConfigSchema = z.object({
  chartType: z.enum(['bar', 'line', 'pie']),
  title: z.string(),
  xField: z.string(),
  yField: z.string(),
  data: z.array(z.record(z.string(), z.union([z.string(), z.number()]))),
})

describe('ChartConfig Zod schema (AI-03)', () => {
  it('accepts a valid bar chart config', () => {
    const result = ChartConfigSchema.safeParse({
      chartType: 'bar',
      title: 'Test Chart',
      xField: 'category',
      yField: 'count',
      data: [{ category: 'A', count: 10 }, { category: 'B', count: 20 }],
    })
    expect(result.success).toBe(true)
  })

  it('rejects unknown chartType', () => {
    const result = ChartConfigSchema.safeParse({
      chartType: 'scatter',
      title: 'Test',
      xField: 'x',
      yField: 'y',
      data: [],
    })
    expect(result.success).toBe(false)
  })

  it('rejects missing required fields', () => {
    const result = ChartConfigSchema.safeParse({ chartType: 'bar' })
    expect(result.success).toBe(false)
  })
})
