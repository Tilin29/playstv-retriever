import { v } from 'convex/values'
import { mutation } from './_generated/server'
import { leaveFeedback } from './model/feedback'
import { feedbackSource } from './schema'

/** Rates the website, with an optional comment for the admins. */
export const create = mutation({
  args: { rating: v.number(), comment: v.optional(v.string()), source: feedbackSource },
  handler: async (ctx, args) => {
    await leaveFeedback(ctx, args)
    return null
  },
})
