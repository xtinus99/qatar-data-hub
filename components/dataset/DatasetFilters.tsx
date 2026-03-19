'use client'
import { useState } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { SlidersHorizontal } from 'lucide-react'
import { useDatasetFilters } from '@/hooks/useDatasetFilters'
import type { OdsFacetValue } from '@/lib/ods/types'

interface DatasetFiltersProps {
  themes: OdsFacetValue[]
  publishers: OdsFacetValue[]
}

// The filter controls — shared between desktop aside and mobile Drawer
function FilterControls({
  themes,
  publishers,
}: DatasetFiltersProps) {
  const [filters, setFilters] = useDatasetFilters()
  const [publisherSearch, setPublisherSearch] = useState('')

  const filteredPublishers = publishers.filter((p) =>
    p.value.toLowerCase().includes(publisherSearch.toLowerCase())
  )

  function toggleTheme(theme: string) {
    const next = filters.themes.includes(theme)
      ? filters.themes.filter((t) => t !== theme)
      : [...filters.themes, theme]
    setFilters({ themes: next, offset: 0 })
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold mb-3">Theme</h3>
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {themes.map((theme) => (
            <div key={theme.value} className="flex items-center gap-2">
              <Checkbox
                id={`theme-${theme.value}`}
                checked={filters.themes.includes(theme.value)}
                onCheckedChange={() => toggleTheme(theme.value)}
              />
              <Label htmlFor={`theme-${theme.value}`} className="text-sm cursor-pointer">
                {theme.value} ({theme.count})
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-3">Publisher</h3>
        <Input
          placeholder="Search publishers..."
          value={publisherSearch}
          onChange={(e) => setPublisherSearch(e.target.value)}
          className="mb-2 h-8 text-sm"
        />
        <div className="space-y-1 max-h-48 overflow-y-auto">
          {filteredPublishers.map((pub) => (
            <button
              key={pub.value}
              onClick={() =>
                setFilters({
                  publisher: filters.publisher === pub.value ? '' : pub.value,
                  offset: 0,
                })
              }
              className={`w-full text-left text-sm px-2 py-1 rounded hover:bg-accent transition-colors ${
                filters.publisher === pub.value ? 'bg-accent font-medium' : ''
              }`}
            >
              {pub.value} ({pub.count})
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-3">Sort By</h3>
        <Select
          value={filters.sort}
          onValueChange={(value) => setFilters({ sort: value, offset: 0 })}
        >
          <SelectTrigger className="h-8 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="-modified">Most recently modified</SelectItem>
            <SelectItem value="title">Alphabetical (A–Z)</SelectItem>
            <SelectItem value="-records_count">Most records first</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}

export function DatasetFilters({ themes, publishers }: DatasetFiltersProps) {
  return (
    <>
      {/* Desktop: fixed sidebar — hidden on mobile */}
      <aside className="hidden md:block w-64 shrink-0">
        <FilterControls themes={themes} publishers={publishers} />
      </aside>

      {/* Mobile: "Filters" button triggers a bottom Drawer — hidden on desktop */}
      <div className="md:hidden">
        <Drawer>
          <DrawerTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </Button>
          </DrawerTrigger>
          <DrawerContent className="px-6 pb-8">
            <DrawerHeader>
              <DrawerTitle>Filters</DrawerTitle>
            </DrawerHeader>
            <FilterControls themes={themes} publishers={publishers} />
          </DrawerContent>
        </Drawer>
      </div>
    </>
  )
}
