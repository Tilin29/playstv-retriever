import { useState } from 'react'
import {
  CLIPS_BEFORE_PROMPT,
  isPromptDone,
  markPromptDone,
  recordClipViewed,
} from '../lib/prompt-state'

/**
 * Counts the clip as viewed, and says what the viewer's feedback prompt shows: nothing
 * until the third different clip a visitor opens, then a request for feedback until
 * they leave some or say "not now". Saying "not now" first shows where feedback can
 * still be left, then the prompt is gone for good.
 */
export function useFeedbackPrompt(clipId: string) {
  const [state, setState] = useState<'hidden' | 'asking' | 'dismissed'>('hidden')
  const [countedClipId, setCountedClipId] = useState<string>()

  // Counted while rendering, as each new clip is shown. Recording a clip twice counts it
  // once, so a repeated render is harmless.
  if (clipId !== countedClipId) {
    setCountedClipId(clipId)
    if (state === 'hidden' && !isPromptDone() && recordClipViewed(clipId) >= CLIPS_BEFORE_PROMPT) {
      setState('asking')
    }
  }

  return {
    state,
    dismiss() {
      markPromptDone()
      setState('dismissed')
    },
    /** After feedback was sent, or the "where to find it" note was read. */
    hide() {
      setState('hidden')
    },
  }
}
