'use client'
import { Badge } from '@/components/ui/badge'
import type { NotebookJobResult } from '@/lib/nlm/sidecar-client'

interface NotebookStatusBadgeProps {
  status: NotebookJobResult['status']
  sourceCount?: number
}

export function NotebookStatusBadge({ status, sourceCount = 0 }: NotebookStatusBadgeProps) {
  if (status === 'pending') {
    return <Badge variant="secondary">Creating notebook...</Badge>
  }
  if (status === 'running') {
    return (
      <div className="flex flex-col gap-1">
        <Badge variant="secondary">Creating notebook...</Badge>
        {sourceCount > 0 && (
          <Badge variant="outline">Adding sources... ({sourceCount} added)</Badge>
        )}
      </div>
    )
  }
  if (status === 'complete') {
    return <Badge variant="default" className="bg-green-600">Done!</Badge>
  }
  if (status === 'error') {
    return <Badge variant="destructive">Failed</Badge>
  }
  return null
}
