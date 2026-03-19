'use client'
import { Badge } from '@/components/ui/badge'
import { X } from 'lucide-react'
import { useDatasetFilters } from '@/hooks/useDatasetFilters'

export function ActiveFilterChips() {
  const [filters, setFilters] = useDatasetFilters()
  const hasFilters = filters.q || filters.themes.length > 0 || filters.publisher

  if (!hasFilters) return null

  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {filters.q && (
        <Badge variant="secondary" className="gap-1">
          Search: {filters.q}
          <X
            className="h-3 w-3 cursor-pointer"
            onClick={() => setFilters({ q: '', offset: 0 })}
          />
        </Badge>
      )}
      {filters.themes.map((theme) => (
        <Badge key={theme} variant="secondary" className="gap-1">
          {theme}
          <X
            className="h-3 w-3 cursor-pointer"
            onClick={() =>
              setFilters({ themes: filters.themes.filter((t) => t !== theme), offset: 0 })
            }
          />
        </Badge>
      ))}
      {filters.publisher && (
        <Badge variant="secondary" className="gap-1">
          {filters.publisher}
          <X
            className="h-3 w-3 cursor-pointer"
            onClick={() => setFilters({ publisher: '', offset: 0 })}
          />
        </Badge>
      )}
    </div>
  )
}
