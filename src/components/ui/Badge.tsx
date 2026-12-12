import type { ReactNode } from 'react'

type BadgeTone = 'neutral' | 'success' | 'accent'

type BadgeProps = {
  tone?: BadgeTone
  children: ReactNode
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'border-line-strong text-muted',
  success: 'border-success bg-success-soft text-success',
  accent: 'border-petrol bg-petrol-soft text-petrol-dark',
}

export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return (
    <span className={`inline-block rounded-full border px-2.5 text-sm font-medium ${TONE_CLASSES[tone]}`}>
      {children}
    </span>
  )
}
