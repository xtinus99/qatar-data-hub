'use client'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { format } from 'date-fns'
import { useDatasetStore } from '@/lib/store'
import type { OdsDataset } from '@/lib/ods/types'

const MAX_SELECTED_DATASETS = 5

const THEME_COLORS: Record<string, string> = {
  'Energy & Environment':        'bg-green-100 text-green-800',
  'Finance & Economy':           'bg-blue-100 text-blue-800',
  'Trade & Industry':            'bg-purple-100 text-purple-800',
  'Culture, Sports & Tourism':   'bg-yellow-100 text-yellow-800',
  'Labour & Employment':         'bg-orange-100 text-orange-800',
  'Transport & Infrastructure':  'bg-cyan-100 text-cyan-800',
  'Education':                   'bg-indigo-100 text-indigo-800',
  'Social Development':          'bg-pink-100 text-pink-800',
  'Population & Demography':     'bg-rose-100 text-rose-800',
  'Health':                      'bg-red-100 text-red-800',
  'Public Safety & Justice':     'bg-slate-100 text-slate-800',
  'Housing & Urban Development': 'bg-amber-100 text-amber-800',
  'Governance & Transparency':   'bg-teal-100 text-teal-800',
  'Science & Technology':        'bg-violet-100 text-violet-800',
  'Agriculture & Food':          'bg-lime-100 text-lime-800',
}

interface DatasetCardProps {
  dataset: OdsDataset
}

export function DatasetCard({ dataset }: DatasetCardProps) {
  const openDataset = useDatasetStore((s) => s.openDataset)
  const selectedDatasets = useDatasetStore((s) => s.selectedDatasets)
  const toggleDatasetSelection = useDatasetStore((s) => s.toggleDatasetSelection)

  const meta = dataset.metas.default  // Always .default — never dataset.metas.title directly
  const isSelected = selectedDatasets.includes(dataset.dataset_id)
  const isAtLimit = selectedDatasets.length >= MAX_SELECTED_DATASETS && !isSelected

  const firstTheme = meta.theme?.[0] ?? ''
  const badgeClass = THEME_COLORS[firstTheme] ?? 'bg-gray-100 text-gray-800'

  const modifiedDate = meta.modified
    ? format(new Date(meta.modified), 'MMM d, yyyy')
    : '—'

  return (
    <Card
      className={`cursor-pointer hover:shadow-md transition-shadow relative ${
        isSelected ? 'ring-2 ring-primary' : ''
      } ${isAtLimit ? 'opacity-60' : ''}`}
      onClick={() => openDataset(dataset.dataset_id)}
    >
      {/* Selection checkbox — top-right corner, stops propagation to openDataset */}
      <div
        className="absolute top-2 right-2 z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <Checkbox
          checked={isSelected}
          disabled={isAtLimit}
          onCheckedChange={() => toggleDatasetSelection(dataset.dataset_id)}
          aria-label={`Select ${meta.title} for analysis`}
        />
      </div>

      <CardHeader className="pb-2 pr-8">
        {firstTheme && (
          <Badge className={`w-fit text-xs ${badgeClass}`}>{firstTheme}</Badge>
        )}
        <h3 className="font-semibold text-sm leading-snug line-clamp-2 mt-1">
          {meta.title}
        </h3>
      </CardHeader>
      <CardContent className="text-xs text-muted-foreground space-y-1">
        <p className="truncate">{meta.publisher}</p>
        <div className="flex justify-between">
          <span>{meta.records_count?.toLocaleString() ?? '—'} records</span>
          <span>{modifiedDate}</span>
        </div>
      </CardContent>
    </Card>
  )
}
