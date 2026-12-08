import type { ReactElement, ReactNode } from 'react'
import { useState } from 'react'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import type { FeedbackSource } from '../hooks/use-leave-feedback'
import { FeedbackForm } from './feedback-form'

/** Opens the feedback form from the given trigger. */
export function FeedbackDialog({
  source,
  trigger,
  children,
  onOpenChange,
}: {
  source: FeedbackSource
  /** The element that opens it; `children` go inside. */
  trigger: ReactElement
  children: ReactNode
  onOpenChange?: (open: boolean) => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        onOpenChange?.(next)
      }}
    >
      <DialogTrigger render={trigger}>{children}</DialogTrigger>
      {/* `data-feedback-form` keeps the clip viewer's ←/→ from switching clips behind it. */}
      <DialogContent data-feedback-form className="max-h-[90svh] overflow-y-auto sm:max-w-md">
        {/* A fresh form each time it opens. */}
        {open && <FeedbackForm source={source} />}
      </DialogContent>
    </Dialog>
  )
}
