import { streamText } from 'ai'
import { anthropicClient, SUMMARY_MODEL } from '@/lib/claude/client'
import { SUMMARY_SYSTEM_PROMPT } from '@/lib/claude/prompts'
import { buildDatasetContextFromResponse } from '@/lib/claude/context'
import { fetchRecords } from '@/lib/ods/records'
import { fetchDatasetById } from '@/lib/ods/catalog'

export const runtime = 'nodejs'
export const maxDuration = 120

export async function POST(req: Request) {
  const body = await req.json() as { datasetId?: string }
  const { datasetId } = body

  if (!datasetId) {
    return new Response('datasetId is required', { status: 400 })
  }

  // Fetch dataset metadata and sample records to build Claude context.
  // fetchDatasetById and fetchRecords use Next.js 'use cache' — results are cached per dataset.
  let dataset: Awaited<ReturnType<typeof fetchDatasetById>>
  let records: Awaited<ReturnType<typeof fetchRecords>>

  try {
    ;[dataset, records] = await Promise.all([
      fetchDatasetById(datasetId),
      fetchRecords(datasetId, { limit: 75 }),
    ])
  } catch (err) {
    console.error('[/api/summarize] Failed to fetch dataset data:', err)
    return new Response('Failed to fetch dataset data', { status: 502 })
  }

  const datasetInfo = buildDatasetContextFromResponse(dataset, records, 75)

  const contextPrompt = `Dataset: ${datasetInfo.title}
Description: ${datasetInfo.description ?? 'No description provided'}
Publisher: ${dataset.metas.default.publisher}
Total records: ${datasetInfo.totalRecords}
Fields: ${JSON.stringify(datasetInfo.fields, null, 2)}
Sample records (first ${datasetInfo.sampleRecords.length} of ${datasetInfo.totalRecords}):
${JSON.stringify(datasetInfo.sampleRecords, null, 2)}`

  const result = streamText({
    model: anthropicClient(SUMMARY_MODEL),
    system: SUMMARY_SYSTEM_PROMPT,
    prompt: contextPrompt,
    maxOutputTokens: 1024,
  })

  return result.toUIMessageStreamResponse()
}
