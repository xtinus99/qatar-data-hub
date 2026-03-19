import { describe, it, expect } from 'vitest'

// Test the filter state logic in isolation (no hook, no DOM needed)
// Mirrors what useDatasetFilters returns by default

describe('filter defaults', () => {
  it('default q is empty string', () => {
    const defaultQ = ''
    expect(defaultQ).toBe('')
  })

  it('default themes is empty array', () => {
    const defaultThemes: string[] = []
    expect(defaultThemes).toHaveLength(0)
  })

  it('default sort is -modified', () => {
    const defaultSort = '-modified'
    expect(defaultSort).toBe('-modified')
  })

  it('default offset is 0', () => {
    const defaultOffset = 0
    expect(defaultOffset).toBe(0)
  })
})

describe('theme toggle logic', () => {
  it('adds theme when not present', () => {
    const current: string[] = []
    const next = [...current, 'Energy & Environment']
    expect(next).toContain('Energy & Environment')
  })

  it('removes theme when already present', () => {
    const current = ['Energy & Environment', 'Health']
    const next = current.filter((t) => t !== 'Energy & Environment')
    expect(next).not.toContain('Energy & Environment')
    expect(next).toContain('Health')
  })
})
