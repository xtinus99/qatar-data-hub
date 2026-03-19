import { fetchCatalogFacets } from '@/lib/ods/catalog'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const data = await fetchCatalogFacets()
    return NextResponse.json(data)
  } catch (error) {
    console.error('[/api/facets] ODS fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch facets' }, { status: 500 })
  }
}
