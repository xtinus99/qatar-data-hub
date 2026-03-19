import { fetchRecords } from '@/lib/ods/records'
import { NextResponse } from 'next/server'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { searchParams } = new URL(request.url)
  try {
    const data = await fetchRecords(id, {
      limit: Number(searchParams.get('limit') ?? 25),
      offset: Number(searchParams.get('offset') ?? 0),
    })
    return NextResponse.json(data)
  } catch (error) {
    console.error(`[/api/datasets/${id}/records] ODS fetch error:`, error)
    return NextResponse.json({ error: 'Failed to fetch records' }, { status: 500 })
  }
}
