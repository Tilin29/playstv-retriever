import { useState } from 'react'
import { ArrowDownIcon, MessageSquareHeartIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { APP_NAME } from '@/hooks/use-document-title'
import { useFeedbackPrompt } from '../hooks/use-feedback-prompt'
import { isPromptDone } from '../lib/prompt-state'
import { FeedbackDialog } from './feedback-dialog'

/**
 * Asks for feedback in the clip viewer once the visitor has opened a few clips. Asked
 * once: "Not now" says where feedback can still be left, and the prompt doesn't return.
 */
export function FeedbackPrompt({ clipId }: { clipId: string }) {
  const { state, dismiss, hide } = useFeedbackPrompt(clipId)
  // The form stays mounted while its dialog is open, even once feedback was sent.
  const [formOpen, setFormOpen] = useState(false)

  if (state === 'dismissed') {
    return (
      <div
        role="status"
        className="flex items-center gap-3 rounded-lg border bg-muted/50 px-3 py-2 text-sm"
      >
        <ArrowDownIcon className="size-4 shrink-0 text-muted-foreground" />
        <p className="flex-1 text-muted-foreground">
          No problem, I won't ask again. You can always leave feedback with the{' '}
          <span className="font-medium text-foreground">Leave feedback</span> link at the
          bottom of every page.
        </p>
        <Button variant="ghost" size="sm" onClick={hide}>
          Got it
        </Button>
      </div>
    )
  }

  if (state !== 'asking' && !formOpen) return null

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border bg-muted/50 px-3 py-2 text-sm">
      <MessageSquareHeartIcon className="size-4 shrink-0 text-primary" />
      <p className="min-w-40 flex-1">Enjoying {APP_NAME}? I'd love to hear what you think.</p>
      <div className="flex items-center gap-1">
        <FeedbackDialog
          source="viewer"
          trigger={<Button size="sm" />}
          onOpenChange={(open) => {
            setFormOpen(open)
            // Sending feedback marks the prompt done; it goes once the dialog closes.
            if (!open && isPromptDone()) hide()
          }}
        >
          Leave feedback
        </FeedbackDialog>
        <Button variant="ghost" size="sm" onClick={dismiss}>
          Not now
        </Button>
      </div>
    </div>
  )
}
