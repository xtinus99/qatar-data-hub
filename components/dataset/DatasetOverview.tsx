'use client'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ExternalLink } from 'lucide-react'
import { format } from 'date-fns'
import type { OdsDataset } from '@/lib/ods/types'

interface DatasetOverviewProps {
  dataset: OdsDataset
}

export function DatasetOverview({ dataset }: DatasetOverviewProps) {
  // Always access via .default — never dataset.metas.title (that path doesn't exist)
  const meta = dataset.metas.default

  const modifiedDate = meta.modified
    ? format(new Date(meta.modified), 'MMMM d, yyyy')
    : '—'

  const dataGovUrl = `https://www.data.gov.qa/explore/dataset/${dataset.dataset_id}/`

  return (
    <div className="space-y-6 pb-8">
      {/* Description */}
      <section>
        <h3 className="text-sm font-semibold mb-2">Description</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {meta.description ?? 'No description available.'}
        </p>
      </section>

      <Separator />

      {/* Metadata grid */}
      <section>
        <h3 className="text-sm font-semibold mb-3">Details</h3>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-muted-foreground text-xs uppercase tracking-wide">Publisher</dt>
            <dd className="font-medium mt-0.5">{meta.publisher}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-xs uppercase tracking-wide">Records</dt>
            <dd className="font-medium mt-0.5">{meta.records_count?.toLocaleString() ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-xs uppercase tracking-wide">Last Updated</dt>
            <dd className="font-medium mt-0.5">{modifiedDate}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-xs uppercase tracking-wide">License</dt>
            <dd className="font-medium mt-0.5">{meta.license ?? 'CC BY 4.0'}</dd>
          </div>
        </dl>
      </section>

      <Separator />

      {/* Field schema table */}
      <section>
        <h3 className="text-sm font-semibold mb-3">Fields ({dataset.fields?.length ?? 0})</h3>
        {dataset.fields && dataset.fields.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-xs text-muted-foreground uppercase">
                  <th className="text-left pb-2 pr-4">Label</th>
                  <th className="text-left pb-2 pr-4">Type</th>
                  <th className="text-left pb-2">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {dataset.fields.map((field) => (
                  <tr key={field.name} className="py-1">
                    <td className="py-2 pr-4 font-medium">{field.label}</td>
                    <td className="py-2 pr-4">
                      <Badge variant="outline" className="text-xs font-mono">
                        {field.type}
                      </Badge>
                    </td>
                    <td className="py-2 text-muted-foreground text-xs">
                      {field.description ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No field information available.</p>
        )}
      </section>

      <Separator />

      {/* External link */}
      <a
        href={dataGovUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
      >
        View on data.gov.qa
        <ExternalLink className="h-3.5 w-3.5" />
      </a>
    </div>
  )
}
