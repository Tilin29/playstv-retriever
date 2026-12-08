import { MessageSquareHeartIcon, StarIcon, Trash2Icon } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { useDeleteFeedback, type FeedbackList as Feedback } from '../hooks/use-moderation'
import { formatDateTime } from '../lib/format'

const SOURCE_LABELS: Record<Feedback['entries'][number]['source'], string> = {
  footer: 'Footer link',
  viewer: 'Clip viewer prompt',
}

/** Visitors' ratings of the website and their comments, newest first. */
export function FeedbackList({
  sessionToken,
  feedback,
}: {
  sessionToken: string
  feedback: Feedback | undefined
}) {
  const { remove, pending, error } = useDeleteFeedback(sessionToken)

  if (feedback === undefined) return <Skeleton className="h-48" />

  if (feedback.entries.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <MessageSquareHeartIcon />
          </EmptyMedia>
          <EmptyTitle>No feedback yet</EmptyTitle>
          <EmptyDescription>
            Ratings and comments visitors leave from the footer or the clip viewer show up here.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {feedback.averageRating !== null && (
        <div className="flex items-center gap-2 text-sm">
          <Stars rating={Math.round(feedback.averageRating)} />
          <span className="font-medium tabular-nums">{feedback.averageRating.toFixed(1)}</span>
          <span className="text-muted-foreground">
            average of {feedback.entries.length}{' '}
            {feedback.entries.length === 1 ? 'rating' : 'ratings'}
          </span>
        </div>
      )}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <ul className="flex flex-col divide-y rounded-lg border">
        {feedback.entries.map((entry) => (
          <li key={entry._id} className="flex items-start gap-3 px-4 py-3 text-sm">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Stars rating={entry.rating} />
                <Badge variant="secondary">{SOURCE_LABELS[entry.source]}</Badge>
                <time className="text-xs text-muted-foreground tabular-nums">
                  {formatDateTime(entry.leftAt)}
                </time>
              </div>
              {entry.comment ? (
                <p className="break-words whitespace-pre-wrap">{entry.comment}</p>
              ) : (
                <p className="text-muted-foreground italic">No comment</p>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Delete feedback"
              title="Delete feedback"
              disabled={pending === entry._id}
              onClick={() => void remove(entry._id)}
            >
              <Trash2Icon />
            </Button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex" role="img" aria-label={`${rating} of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <StarIcon
          key={value}
          className={cn(
            'size-4',
            value <= rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/40',
          )}
        />
      ))}
    </span>
  )
}
