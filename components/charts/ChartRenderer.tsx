// Stub — implementation in plan 02-03
// This file exists so test scaffolds can import it without resolution errors.
// Tests will turn green when ChartRenderer is fully implemented.

export function ChartRenderer({ config }: { config: unknown }) {
  if (!config) return <p>Could not generate chart.</p>
  return <div data-testid="chart-stub">Chart placeholder</div>
}
