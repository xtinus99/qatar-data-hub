// lib/nlm/format-source.ts
const MAX_SOURCE_BYTES = 10_000  // 10KB — conservative cap for NotebookLM source size limits

export function formatDatasetAsSource(dataset: {
  title: string
  description: string
  fields: Array<{ name: string; label: string; type: string }>
  records: Record<string, unknown>[]
}): string {
  const fieldList = dataset.fields
    .map((f) => `- ${f.label} (${f.type})`)
    .join('\n')

  const sampleRows = dataset.records
    .slice(0, 100)
    .map((r) => Object.values(r).join(' | '))
    .join('\n')

  const text = [
    `# Dataset: ${dataset.title}`,
    '',
    dataset.description,
    '',
    '## Fields',
    fieldList,
    '',
    '## Sample Data (first 100 rows)',
    sampleRows,
  ].join('\n')

  // Enforce byte cap — truncate and add notice if over limit
  const encoder = new TextEncoder()
  const bytes = encoder.encode(text)
  if (bytes.length <= MAX_SOURCE_BYTES) return text

  // Truncate to MAX_SOURCE_BYTES and add truncation notice
  const truncated = new TextDecoder().decode(bytes.slice(0, MAX_SOURCE_BYTES))
  return truncated + '\n\n[Content truncated to fit NotebookLM source size limit]'
}
