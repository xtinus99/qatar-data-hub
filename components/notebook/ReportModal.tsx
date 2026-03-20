'use client'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

interface ReportModalProps {
  open: boolean
  onClose: () => void
  notebookId: string
  reportMarkdown: string | null
  status: 'idle' | 'pending' | 'running' | 'complete' | 'error'
}

export function ReportModal({ open, onClose, notebookId, reportMarkdown, status }: ReportModalProps) {
  function handleDownload() {
    if (!reportMarkdown) return
    const blob = new Blob([reportMarkdown], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `briefing-${notebookId}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose() }}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Report Preview</DialogTitle>
        </DialogHeader>

        {(status === 'pending' || status === 'running') && (
          <div className="py-6 flex flex-col items-center gap-3">
            <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary animate-pulse rounded-full w-2/3" />
            </div>
            <p className="text-sm text-muted-foreground">
              Generating briefing... (estimated 30-60 seconds)
            </p>
          </div>
        )}

        {status === 'complete' && reportMarkdown && (
          <div className="flex flex-col gap-4">
            <div className="rounded-md border bg-muted/30 p-4 overflow-y-auto max-h-96">
              <pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed">
                {reportMarkdown}
              </pre>
            </div>
            <div className="flex justify-end">
              <Button size="sm" onClick={handleDownload}>
                Download .md
              </Button>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="py-4">
            <p className="text-sm text-destructive">Report generation failed. Please try again.</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
