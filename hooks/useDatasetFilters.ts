'use client'
import { useQueryStates, parseAsString, parseAsArrayOf, parseAsInteger } from 'nuqs'

export function useDatasetFilters() {
  return useQueryStates(
    {
      q: parseAsString.withDefault(''),
      themes: parseAsArrayOf(parseAsString).withDefault([]),
      publisher: parseAsString.withDefault(''),
      sort: parseAsString.withDefault('-modified'),
      offset: parseAsInteger.withDefault(0),
    },
    { shallow: false }
    // shallow: false is REQUIRED — triggers Next.js router navigation so
    // the page Server Component re-renders with new searchParams.
    // Without this, URL updates but server data does not refresh.
  )
}
