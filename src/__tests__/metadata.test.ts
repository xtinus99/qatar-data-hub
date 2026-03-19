import { describe, it, expect } from 'vitest'
import { formatRecordCount, getFirstNColumns } from '@/components/dataset/DatasetRecordTable'

describe('formatRecordCount', () => {
  it('formats large numbers with locale separators', () => {
    expect(formatRecordCount(1234567)).toBe('1,234,567')
  })

  it('formats zero', () => {
    expect(formatRecordCount(0)).toBe('0')
  })
})

describe('getFirstNColumns', () => {
  const fields = Array.from({ length: 12 }, (_, i) => ({ name: `field_${i}`, label: `Field ${i}`, type: 'text', description: null }))

  it('returns exactly n items when array is larger than n', () => {
    expect(getFirstNColumns(fields, 8)).toHaveLength(8)
  })

  it('returns all items when array is smaller than n', () => {
    const small = fields.slice(0, 5)
    expect(getFirstNColumns(small, 8)).toHaveLength(5)
  })
})
