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
          {/* SearchBar uses nuqs — must be inside Suspense for static prerender */}
          <Suspense fallback={<div className="w-full max-w-md h-10" />}>
            <SearchBar />
          </Suspense>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 flex gap-8">
        {/* DatasetFilters uses nuqs — must be inside Suspense */}
        <Suspense fallback={<aside className="hidden md:block w-64 shrink-0" />}>
          <DatasetFilters themes={themes} publishers={publishers} />
        </Suspense>

        <div className="flex-1 min-w-0">
          {/* ActiveFilterChips uses nuqs — must be inside Suspense */}
          <Suspense fallback={null}>
            <ActiveFilterChips />
          </Suspense>
          <Suspense fallback={null}>
            <DatasetGrid />
          </Suspense>
        </div>
      </main>

      <DatasetSlideOver />
    </div>
  )
}
