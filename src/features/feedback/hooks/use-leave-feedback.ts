import { useState } from 'react'
import { useMutation } from 'convex/react'
import type { FunctionArgs } from 'convex/server'
import { ConvexError } from 'convex/values'
import { api } from '@convex/_generated/api'
import { markPromptDone } from '../lib/prompt-state'

export type FeedbackSource = FunctionArgs<typeof api.feedback.create>['source']

/** Sends the visitor's rating and comment to the admins. */
export function useLeaveFeedback(source: FeedbackSource) {
  const createFeedback = useMutation(api.feedback.create)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()

  /** Resolves to whether the feedback was sent. */
  async function leaveFeedback(rating: number, comment: string) {
    setPending(true)
    setError(undefined)
    try {
      await createFeedback({ rating, comment: comment.trim() || undefined, source })
      // Whoever left feedback isn't asked for it again in the viewer.
      markPromptDone()
      return true
    } catch (caught) {
      setError(caught instanceof ConvexError ? String(caught.data) : "Couldn't send your feedback")
      return false
    } finally {
      setPending(false)
    }
  }

  return { leaveFeedback, pending, error }
}
