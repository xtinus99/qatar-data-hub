import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import { resolve } from 'path'

const catalogSrc = readFileSync(resolve(__dirname, '../../lib/ods/catalog.ts'), 'utf-8')
const recordsSrc = readFileSync(resolve(__dirname, '../../lib/ods/records.ts'), 'utf-8')

describe('ODS lib functions have use cache', () => {
  it('catalog.ts contains "use cache" directive', () => {
    expect(catalogSrc).toContain("'use cache'")
  })

  it('records.ts contains "use cache" directive', () => {
    expect(recordsSrc).toContain("'use cache'")
  })

  it('catalog.ts contains cacheLife("hours")', () => {
    expect(catalogSrc).toContain("cacheLife('hours')")
  })

  it('records.ts contains cacheLife("hours")', () => {
    expect(recordsSrc).toContain("cacheLife('hours')")
  })
})
