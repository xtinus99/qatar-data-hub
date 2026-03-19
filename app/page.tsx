import { Suspense } from 'react'
import { fetchCatalogFacets } from '@/lib/ods/catalog'
import { DatasetFilters } from '@/components/dataset/DatasetFilters'
import { DatasetGrid } from '@/components/dataset/DatasetGrid'
import { ActiveFilterChips } from '@/components/dataset/ActiveFilterChips'
import { DatasetSlideOver } from '@/components/dataset/DatasetSlideOver'
import { SearchBar } from '@/components/dataset/SearchBar'
import type { OdsFacetResponse } from '@/lib/ods/types'

export default async function Home() {
  // Prefetch facets server-side — sidebar renders instantly with real counts
  const facetsRaw = await fetchCatalogFacets() as { facets?: OdsFacetResponse }
  const themes = facetsRaw?.facets?.theme ?? []
  const publishers = facetsRaw?.facets?.publisher ?? []

  return (
    <div className="min-h-screen">
      <header className="border-b px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <h1 className="text-xl font-bold shrink-0">Qatar Data Hub</h1>
          <SearchBar />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 flex gap-8">
        <DatasetFilters themes={themes} publishers={publishers} />

        <div className="flex-1 min-w-0">
          {/* Mobile: Filters button sits above chips and grid */}
          <div className="flex items-center gap-3 mb-4 md:hidden">
            {/* DatasetFilters renders the Drawer trigger only on mobile */}
          </div>
          <ActiveFilterChips />
          <Suspense fallback={null}>
            <DatasetGrid />
          </Suspense>
        </div>
      </main>

      <DatasetSlideOver />
    </div>
  )
}
