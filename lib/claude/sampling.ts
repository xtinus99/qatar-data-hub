/**
 * Token budget: 1 record ≈ 15 tokens. Keep context under 8k tokens for dataset data.
 * Single dataset: 75 rows max. 3+ datasets: 30 rows max (to stay under budget across turns).
 */
export function sampleRecords(
  records: Record<string, unknown>[],
  maxRows: number
): Record<string, unknown>[] {
  return records.slice(0, maxRows)
}

/**
 * Return per-dataset row limit based on number of datasets being analyzed.
 * 1-2 datasets: 75 rows. 3-5 datasets: 30 rows (token budget constraint).
 */
export function rowLimitForDatasetCount(datasetCount: number): number {
  return datasetCount >= 3 ? 30 : 75
}
