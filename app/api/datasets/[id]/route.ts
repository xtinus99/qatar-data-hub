import { fetchDatasetById } from '@/lib/ods/catalog'
import { NextResponse } from 'next/server'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const data = await fetchDatasetById(id)
    return NextResponse.json(data)
  } catch (error) {
    console.error(`[/api/datasets/${id}] ODS fetch error:`, error)
    return NextResponse.json({ error: 'Dataset not found' }, { status: 404 })
  }
}
