import { fetchDatasets } from '@/lib/ods/catalog'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)

  const rawThemes = searchParams.getAll('theme')
  const themesParam = searchParams.get('themes')

  // Support both ?theme=X&theme=Y (from URLSearchParams array) and ?themes=X,Y
  const themes = rawThemes.length > 0
    ? rawThemes
    : themesParam
    ? themesParam.split(',').filter(Boolean)
    : []

  try {
    const data = await fetchDatasets({
      q: searchParams.get('q') ?? undefined,
      themes,
      publisher: searchParams.get('publisher') ?? undefined,
      limit: Number(searchParams.get('limit') ?? 20),
      offset: Number(searchParams.get('offset') ?? 0),
      orderBy: searchParams.get('sort') ?? '-modified',
    })
    return NextResponse.json(data)
  } catch (error) {
    console.error('[/api/datasets] ODS fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch datasets' }, { status: 500 })
  }
}
