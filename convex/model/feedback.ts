// Visitors' ratings of the website and what they'd like to say, for the admin panel.
// Anonymous: only the rating, comment and where it was left from are kept.
import { HOUR, RateLimiter } from '@convex-dev/rate-limiter'
import type { Infer } from 'convex/values'
import { ConvexError } from 'convex/values'
import { components } from '../_generated/api'
import type { Id } from '../_generated/dataModel'
import type { MutationCtx, QueryCtx } from '../_generated/server'
import type { feedbackSource } from '../schema'

export const MAX_COMMENT_LENGTH = 1000

const rateLimiter = new RateLimiter(components.rateLimiter, {
  // Keeps a script from flooding the admin panel; real visitors never come close.
  leaveFeedback: { kind: 'token bucket', rate: 60, period: HOUR, capacity: 20 },
})

export async function leaveFeedback(
  ctx: MutationCtx,
  {
    rating,
    comment,
    source,
  }: { rating: number; comment?: string; source: Infer<typeof feedbackSource> },
) {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new ConvexError('Pick a rating from 1 to 5 stars')
  }
  const trimmed = comment?.trim() ?? ''
  if (trimmed.length > MAX_COMMENT_LENGTH) {
    throw new ConvexError(`Keep the comment under ${MAX_COMMENT_LENGTH} characters`)
  }
  const { ok } = await rateLimiter.limit(ctx, 'leaveFeedback')
  if (!ok) throw new ConvexError('Too much feedback right now. Try again later.')
  await ctx.db.insert('feedback', { rating, ...(trimmed && { comment: trimmed }), source })
}

/** The newest feedback first, and the average of every rating listed. */
export async function listFeedback(ctx: QueryCtx, limit: number) {
  const entries = await ctx.db.query('feedback').order('desc').take(limit)
  const total = entries.reduce((sum, entry) => sum + entry.rating, 0)
  return {
    averageRating: entries.length > 0 ? total / entries.length : null,
    entries: entries.map((entry) => ({
      _id: entry._id,
      rating: entry.rating,
      comment: entry.comment ?? null,
      source: entry.source,
      leftAt: entry._creationTime,
    })),
  }
}

export async function deleteFeedback(ctx: MutationCtx, feedbackId: Id<'feedback'>) {
  if (await ctx.db.get('feedback', feedbackId)) await ctx.db.delete('feedback', feedbackId)
}
