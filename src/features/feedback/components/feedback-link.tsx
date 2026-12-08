import { MessageSquareHeartIcon } from 'lucide-react'
import { FeedbackDialog } from './feedback-dialog'

/** The footer's "Leave feedback" link, so feedback can always be left from any page. */
export function FeedbackLink() {
  return (
    <FeedbackDialog
      source="footer"
      trigger={
        <button
          type="button"
          className="inline-flex cursor-pointer items-center gap-1 underline underline-offset-3 hover:text-foreground"
        />
      }
    >
      <MessageSquareHeartIcon className="size-3.5" />
      Leave feedback
    </FeedbackDialog>
  )
}
