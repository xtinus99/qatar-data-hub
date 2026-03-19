'use client'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type ColumnPinningState,
  type PaginationState,
  type Column,
} from '@tanstack/react-table'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { format } from 'date-fns'
import type { OdsField, OdsRecordsResponse } from '@/lib/ods/types'

// Exported pure functions for testability
export function computePageCount(totalCount: number, pageSize: number): number {
  if (totalCount === 0) return 0
  return Math.ceil(totalCount / pageSize)
}

export function getFirstNColumns<T>(items: T[], n: number): T[] {
  return items.slice(0, n)
}

export function formatRecordCount(count: number): string {
  return count.toLocaleString()
}

// Returns the page numbers to display, inserting null for ellipsis gaps.
// Always shows first, last, current, and ±1 neighbors. Everything else collapses to ellipsis.
export function buildPageRange(current: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

  const pages: (number | null)[] = []
  const add = (n: number) => { if (!pages.includes(n)) pages.push(n) }

  add(1)
  if (current > 3) pages.push(null)           // left ellipsis
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p++) add(p)
  if (current < total - 2) pages.push(null)   // right ellipsis
  add(total)

  return pages
}

function getCommonPinningStyles(column: Column<Record<string, unknown>>): React.CSSProperties {
  const isPinned = column.getIsPinned()
  return isPinned
    ? { left: `${column.getStart('left')}px`, position: 'sticky', zIndex: 1, backgroundColor: 'hsl(var(--background))' }
    : {}
}

function formatCellValue(value: unknown, fieldType: string): string {
  if (value === null || value === undefined) return '—'
  if (fieldType === 'date' || fieldType === 'datetime') {
    try {
      return format(new Date(String(value)), 'MMM d, yyyy')
    } catch {
      return String(value)
    }
  }
  if (typeof value === 'number') return value.toLocaleString()
  return String(value)
}

const PAGE_SIZE = 25
const DEFAULT_VISIBLE_COLUMNS = 8

interface DatasetRecordTableProps {
  datasetId: string
  fields: OdsField[]
  hasRecords: boolean
}

export function DatasetRecordTable({ datasetId, fields, hasRecords }: DatasetRecordTableProps) {
  const [showAllColumns, setShowAllColumns] = useState(false)
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: PAGE_SIZE })

  const offset = pagination.pageIndex * PAGE_SIZE

  const { data, isPending } = useQuery<OdsRecordsResponse>({
    queryKey: ['records', datasetId, offset],
    queryFn: () =>
      fetch(`/api/datasets/${datasetId}/records?limit=${PAGE_SIZE}&offset=${offset}`).then((r) => r.json()),
    enabled: hasRecords,
  })

  if (!hasRecords) {
    return (
      <div className="py-8 text-center text-sm text-muted-foreground">
        No records available for this dataset.
      </div>
    )
  }

  const totalCount = data?.total_count ?? 0
  const pageCount = computePageCount(totalCount, PAGE_SIZE)
  const rows = data?.results ?? []
  const currentPage = pagination.pageIndex + 1  // 1-based for display

  // Determine which fields to show — use label for column header, not name
  const visibleFields = showAllColumns
    ? fields
    : getFirstNColumns(fields, DEFAULT_VISIBLE_COLUMNS)

  const columns: ColumnDef<Record<string, unknown>>[] = visibleFields.map((field) => ({
    id: field.name,
    header: field.label,
    accessorFn: (row) => row[field.name],
    cell: ({ getValue }) => (
      <span className="whitespace-nowrap text-xs">
        {formatCellValue(getValue(), field.type)}
      </span>
    ),
  }))

  const firstColumnId = visibleFields[0]?.name ?? ''
  const [columnPinning] = useState<ColumnPinningState>({ left: [firstColumnId] })

  const table = useReactTable({
    data: rows,
    columns,
    state: { columnPinning, pagination },
    onPaginationChange: setPagination,
    manualPagination: true,
    pageCount,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  const pageRange = buildPageRange(currentPage, pageCount)

  return (
    <div className="space-y-3 pb-8">
      {fields.length > DEFAULT_VISIBLE_COLUMNS && (
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAllColumns((v) => !v)}
          >
            {showAllColumns ? 'Show fewer columns' : `Show all ${fields.length} columns`}
          </Button>
        </div>
      )}

      {isPending ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="overflow-x-auto border rounded-md">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="border-b">
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      style={getCommonPinningStyles(header.column)}
                      className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground whitespace-nowrap"
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y">
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-3 py-8 text-center text-muted-foreground">
                    No records found.
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        style={getCommonPinningStyles(cell.column)}
                        className="px-3 py-2 text-xs max-w-48 truncate"
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination controls: Previous | page numbers | Next */}
      {pageCount > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {formatRecordCount(totalCount)} records
          </span>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => table.previousPage()}
                  aria-disabled={!table.getCanPreviousPage()}
                  className={!table.getCanPreviousPage() ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                />
              </PaginationItem>

              {pageRange.map((page, idx) =>
                page === null ? (
                  <PaginationItem key={`ellipsis-${idx}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={page}>
                    <PaginationLink
                      isActive={page === currentPage}
                      onClick={() => table.setPageIndex(page - 1)}
                      className="cursor-pointer"
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                )
              )}

              <PaginationItem>
                <PaginationNext
                  onClick={() => table.nextPage()}
                  aria-disabled={!table.getCanNextPage()}
                  className={!table.getCanNextPage() ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  )
}
