'use client'
import { z } from 'zod'
import { DataBarChart } from './DataBarChart'
import { DataLineChart } from './DataLineChart'
import { DataPieChart } from './DataPieChart'

// ChartConfig schema — used by both /api/chart route and ChartRenderer for type safety
export const ChartConfigSchema = z.object({
  chartType: z.enum(['bar', 'line', 'pie']),
  title: z.string(),
  xField: z.string(),
  yField: z.string(),
  data: z.array(z.record(z.string(), z.union([z.string(), z.number()]))),
})

export type ChartConfig = z.infer<typeof ChartConfigSchema>

interface ChartRendererProps {
  config: ChartConfig | null
}

export function ChartRenderer({ config }: ChartRendererProps) {
  if (!config) {
    return (
      <p className="text-muted-foreground text-sm py-2">
        Could not generate chart.
      </p>
    )
  }

  return (
    // Explicit width + min-height required — ResponsiveContainer needs defined parent width
    // flex-1 alone resolves to 0px on initial render (Pitfall 6 from RESEARCH.md)
    <div className="w-full min-h-[300px]">
      <p className="text-sm font-medium mb-2">{config.title}</p>
      {config.chartType === 'bar' && <DataBarChart config={config} />}
      {config.chartType === 'line' && <DataLineChart config={config} />}
      {config.chartType === 'pie' && <DataPieChart config={config} />}
      {!['bar', 'line', 'pie'].includes(config.chartType) && (
        <p className="text-muted-foreground text-sm py-2">Could not generate chart.</p>
      )}
    </div>
  )
}
