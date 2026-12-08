// Whether to ask the visitor for feedback in the clip viewer, remembered in this browser
// only. Storage can be unavailable (private windows, blocked site data); the visitor is
// then asked at most once per visit.

/** How many different clips a visitor opens before being asked. */
export const CLIPS_BEFORE_PROMPT = 3

const VIEWED_KEY = 'feedback-viewed-clips'
// Set once feedback was left or the visitor said "not now"; they aren't asked again.
const DONE_KEY = 'feedback-prompt-done'

let viewedThisVisit: string[] = []
let doneThisVisit = false

function readViewed(): string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(VIEWED_KEY) ?? '[]')
    return Array.isArray(stored) ? stored.filter((id) => typeof id === 'string') : []
  } catch {
    return viewedThisVisit
  }
}

/** Remembers that the clip was opened; returns how many different clips were. */
export function recordClipViewed(clipId: string): number {
  const viewed = readViewed()
  if (viewed.includes(clipId) || viewed.length >= CLIPS_BEFORE_PROMPT) return viewed.length
  viewedThisVisit = [...viewed, clipId]
  try {
    localStorage.setItem(VIEWED_KEY, JSON.stringify(viewedThisVisit))
  } catch {
    // Counted for this visit only.
  }
  return viewedThisVisit.length
}

export function isPromptDone(): boolean {
  try {
    return localStorage.getItem(DONE_KEY) === 'true' || doneThisVisit
  } catch {
    return doneThisVisit
  }
}

export function markPromptDone() {
  doneThisVisit = true
  try {
    localStorage.setItem(DONE_KEY, 'true')
  } catch {
    // Not asked again this visit.
  }
}
