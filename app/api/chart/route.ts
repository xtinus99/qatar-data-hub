import { generateText, Output } from 'ai'
import { anthropicClient, CHART_MODEL } from '@/lib/claude/client'
import { CHART_SYSTEM_PROMPT } from '@/lib/claude/prompts'
import { ChartConfigSchema } from '@/components/charts/ChartRenderer'
import type { DatasetContext } from '@/lib/claude/context'

// Non-streaming — chart config must be fully validated before client renders Recharts
// Using streaming would require partial JSON parsing which causes Recharts crashes (Pitfall 4)
export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(req: Request) {
  const { datasetContext }: { datasetContext: DatasetContext } = await req.json()

  if (!datasetContext?.datasets?.length) {
    return Response.json({ error: 'No dataset context provided' }, { status: 400 })
  }

  // Build a concise prompt with field names and sample data for the primary dataset
  // Non-null assertion safe — we checked datasets.length > 0 above
  const primaryDataset = datasetContext.datasets[0]!
  const fieldNames = primaryDataset.fields.map((f) => `${f.name} (${f.type})`).join(', ')
  const sampleJson = JSON.stringify(primaryDataset.sampleRecords.slice(0, 20))

  const prompt = `Dataset: ${primaryDataset.title}
Fields: ${fieldNames}
Sample data (${Math.min(primaryDataset.sampleRecords.length, 20)} records): ${sampleJson}

Generate the most insightful chart possible from this data.`

  try {
    const { output } = await generateText({
      model: anthropicClient(CHART_MODEL),
      output: Output.object({ schema: ChartConfigSchema }),
      system: CHART_SYSTEM_PROMPT,
      prompt,
      maxOutputTokens: 1024,
    })

    return Response.json(output)
  } catch (error) {
    console.error('[/api/chart] Chart generation failed:', error)
    return Response.json(
      { error: 'Chart generation failed. The data may not be suitable for visualization.' },
      { status: 422 }
    )
  }
}
