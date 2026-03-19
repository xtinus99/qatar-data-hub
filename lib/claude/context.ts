import type { OdsDataset, OdsRecordsResponse } from '@/lib/ods/types'
import { sampleRecords } from './sampling'

export interface DatasetContext {
  datasets: {
    id: string
    title: string
    description: string | null
    fields: { name: string; label: string; type: string }[]
    sampleRecords: Record<string, unknown>[]
    totalRecords: number
  }[]
}

export function buildDatasetContextFromResponse(
  dataset: OdsDataset,
  records: OdsRecordsResponse,
  maxRows = 75
): DatasetContext['datasets'][0] {
  return {
    id: dataset.dataset_id,
    title: dataset.metas.default.title,
    description: dataset.metas.default.description,
    fields: dataset.fields.map((f) => ({
      name: f.name,
      label: f.label,
      type: f.type,
    })),
    sampleRecords: sampleRecords(records.results, maxRows),
    totalRecords: records.total_count,
  }
}

/**
 * Build the system prompt body incorporating dataset context.
 * Injects field schema + sampled records as JSON. Sliding window: pass only last 5
 * messages from chat history to keep token cost bounded across turns.
 */
export function buildSystemPrompt(context: DatasetContext): string {
  const datasetsJson = JSON.stringify(context.datasets, null, 2)
  return `${CONTEXT_PREAMBLE}\n\n${datasetsJson}`
}

const CONTEXT_PREAMBLE = `You are an AI assistant helping users understand Qatar government datasets. You have access to the dataset field schema and a sample of records. Answer questions accurately based on the data provided. If asked to generate a chart, respond ONLY with a JSON block (no explanation) matching this schema: { chartType: "bar"|"line"|"pie", title: string, xField: string, yField: string, data: Array<Record<string, string|number>> }`
