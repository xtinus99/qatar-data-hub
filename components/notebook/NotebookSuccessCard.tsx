'use client'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface NotebookSuccessCardProps {
  notebookTitle: string
  sourceCount: number
  notebookUrl: string
  onGenerateReport?: () => void
  reportJobStatus?: 'idle' | 'pending' | 'running' | 'complete' | 'error'
}

export function NotebookSuccessCard({ notebookTitle, sourceCount, notebookUrl, onGenerateReport, reportJobStatus }: NotebookSuccessCardProps) {
  return (
    <div className="rounded-lg border bg-green-50 p-4 flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-green-500" aria-hidden />
        <span className="font-medium text-sm">{notebookTitle}</span>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Badge variant="outline" className="text-xs">{sourceCount} source{sourceCount !== 1 ? 's' : ''}</Badge>
        <span>added to notebook</span>
      </div>
      <Button asChild size="sm" className="mt-1">
        <a href={notebookUrl} target="_blank" rel="noopener noreferrer">
          Open in NotebookLM
        </a>
      </Button>
      {onGenerateReport && (
        <Button
          variant="outline"
          size="sm"
          onClick={onGenerateReport}
          disabled={reportJobStatus === 'pending' || reportJobStatus === 'running'}
        >
          {reportJobStatus === 'running' ? 'Generating...' : 'Generate Report'}
        </Button>
      )}
    </div>
  )
}
