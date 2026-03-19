'use client'
import { Button } from '@/components/ui/button'
import type { OdsField } from '@/lib/ods/types'

interface SuggestedQuestionsProps {
  fields: OdsField[]
  onSelect: (question: string) => void
}

/**
 * Generate 3-4 suggested questions from dataset field names.
 * Heuristic: pick numeric/date fields for trend questions, text fields for distribution questions.
 */
function generateSuggestions(fields: OdsField[]): string[] {
  if (!fields.length) return []

  const numericFields = fields.filter((f) =>
    ['integer', 'double', 'number'].includes(f.type)
  )
  const dateFields = fields.filter((f) =>
    ['date', 'datetime'].includes(f.type)
  )
  const textFields = fields.filter((f) => f.type === 'text')

  const suggestions: string[] = []
  const firstNumeric = numericFields[0]
  const firstDate = dateFields[0]

  if (firstNumeric) {
    suggestions.push(`What is the distribution of ${firstNumeric.label}?`)
  }
  if (numericFields.length >= 2 && firstNumeric) {
    suggestions.push(
      `Which ${textFields[0]?.label ?? 'category'} has the highest ${firstNumeric.label}?`
    )
  }
  if (firstDate && firstNumeric) {
    suggestions.push(
      `How has ${firstNumeric.label} changed over time?`
    )
  }
  if (suggestions.length < 3) {
    suggestions.push('Summarize the key trends in this dataset.')
    suggestions.push('What are the most notable outliers or anomalies?')
  }

  return suggestions.slice(0, 4)
}

export function SuggestedQuestions({ fields, onSelect }: SuggestedQuestionsProps) {
  const suggestions = generateSuggestions(fields)

  if (!suggestions.length) return null

  return (
    <div className="flex flex-wrap gap-2 px-3 pb-2">
      {suggestions.map((q) => (
        <Button
          key={q}
          variant="outline"
          size="sm"
          className="text-xs h-7 text-muted-foreground hover:text-foreground"
          onClick={() => onSelect(q)}
        >
          {q}
        </Button>
      ))}
    </div>
  )
}
