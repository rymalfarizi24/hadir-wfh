import { CircleCheck, CircleX } from 'lucide-react'
import { cn } from '../lib/utils'

export function FormError({ children }: { children: React.ReactNode }) {
  if (!children) return null

  return (
    <p
      role="alert"
      className="flex items-start gap-2 rounded-lg bg-destructive-soft px-3 py-2 text-sm text-destructive"
    >
      <CircleX className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}

export function FormSuccess({ children }: { children: React.ReactNode }) {
  if (!children) return null

  return (
    <p
      role="status"
      className="flex items-start gap-2 rounded-lg bg-primary-soft px-3 py-2 text-sm text-primary"
    >
      <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}

/** A muted, centred empty state inside a bordered area. */
export function EmptyState({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'rounded-[var(--radius-card)] border border-dashed border-border bg-background px-6 py-10 text-center text-sm text-muted-foreground',
        className,
      )}
    >
      {children}
    </div>
  )
}
