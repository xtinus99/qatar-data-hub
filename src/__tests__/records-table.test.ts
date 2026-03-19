import { describe, it, expect } from 'vitest'
import { computePageCount, buildPageRange } from '@/components/dataset/DatasetRecordTable'

describe('computePageCount', () => {
  it('returns correct page count for 247 records at 25 per page', () => {
    expect(computePageCount(247, 25)).toBe(10)
  })

  it('returns 0 when total count is 0', () => {
    expect(computePageCount(0, 25)).toBe(0)
  })

  it('returns 1 for exactly one page', () => {
    expect(computePageCount(25, 25)).toBe(1)
  })

  it('returns 1 for fewer than one page', () => {
    expect(computePageCount(10, 25)).toBe(1)
  })
})

describe('buildPageRange', () => {
  it('returns all pages when total <= 7', () => {
    expect(buildPageRange(1, 5)).toEqual([1, 2, 3, 4, 5])
    expect(buildPageRange(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('inserts left ellipsis when current is far from start', () => {
    const range = buildPageRange(6, 10)
    expect(range[0]).toBe(1)
    expect(range).toContain(null)  // ellipsis present
    expect(range).toContain(6)
    expect(range[range.length - 1]).toBe(10)
  })

  it('inserts right ellipsis when current is far from end', () => {
    const range = buildPageRange(2, 10)
    expect(range[0]).toBe(1)
    expect(range).toContain(null)
    expect(range[range.length - 1]).toBe(10)
  })

  it('always includes first and last page', () => {
    const range = buildPageRange(5, 10)
    expect(range[0]).toBe(1)
    expect(range[range.length - 1]).toBe(10)
  })
})
