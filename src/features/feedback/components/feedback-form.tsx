import { useState, type FormEvent } from 'react'
import { CheckCircle2Icon, StarIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { APP_NAME } from '@/hooks/use-document-title'
import { cn } from '@/lib/utils'
import { useLeaveFeedback, type FeedbackSource } from '../hooks/use-leave-feedback'

const MAX_COMMENT_LENGTH = 1000
const RATINGS = [1, 2, 3, 4, 5] as const
const RATING_LABELS = ['Poor', 'Could be better', 'Okay', 'Good', 'Great'] as const

/** A star rating and comment, for the inside of a dialog. */
export function FeedbackForm({ source }: { source: FeedbackSource }) {
  const { leaveFeedback, pending, error } = useLeaveFeedback(source)
  const [rating, setRating] = useState<number>()
  const [hovered, setHovered] = useState<number>()
  const [comment, setComment] = useState('')
  const [sent, setSent] = useState(false)
  const shown = hovered ?? rating

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!rating) return
    if (await leaveFeedback(rating, comment)) setSent(true)
  }

  if (sent) {
    return (
      <>
        <DialogHeader>
          <CheckCircle2Icon className="size-8 text-primary" />
          <DialogTitle>Thanks for your feedback</DialogTitle>
          <DialogDescription>It really helps make {APP_NAME} better.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button />}>Done</DialogClose>
        </DialogFooter>
      </>
    )
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>How's {APP_NAME} working for you?</DialogTitle>
        <DialogDescription>
          Rate the website and tell me what you'd like to see. Feedback is anonymous.
        </DialogDescription>
      </DialogHeader>
      <FieldSet>
        <FieldLegend variant="label" className="sr-only">
          Rating
        </FieldLegend>
        <div className="flex items-center gap-3">
          <div
            role="radiogroup"
            aria-label="Rating"
            className="flex"
            onMouseLeave={() => setHovered(undefined)}
          >
            {RATINGS.map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} ${value === 1 ? 'star' : 'stars'}: ${RATING_LABELS[value - 1]}`}
                onClick={() => setRating(value)}
                onMouseEnter={() => setHovered(value)}
                className="rounded-md p-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <StarIcon
                  className={cn(
                    'size-7 transition-colors',
                    shown && value <= shown
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-muted-foreground/50',
                  )}
                />
              </button>
            ))}
          </div>
          <span className="text-sm text-muted-foreground" aria-hidden>
            {shown ? RATING_LABELS[shown - 1] : 'Pick a rating'}
          </span>
        </div>
      </FieldSet>
      <Field>
        <FieldLabel htmlFor={`feedback-comment-${source}`}>
          Comment <span className="text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Textarea
          id={`feedback-comment-${source}`}
          value={comment}
          maxLength={MAX_COMMENT_LENGTH}
          placeholder="What do you like? What's missing or broken?"
          onChange={(event) => setComment(event.target.value)}
        />
      </Field>
      {error && <FieldError>{error}</FieldError>}
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
        <Button type="submit" disabled={!rating || pending}>
          {pending ? 'Sending…' : 'Send feedback'}
        </Button>
      </DialogFooter>
    </form>
  )
}
