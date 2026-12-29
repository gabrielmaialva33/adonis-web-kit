import type { ReactNode } from 'react'

import { cn } from '~/lib/utils'

interface PageHeaderProps {
  /** The menu label on top-level pages; the record's name on detail pages. */
  title: string
  /** One sentence on what the person does here. */
  description?: string
  /** One primary action at most; the others are `outline` or `ghost`. */
  actions?: ReactNode
  className?: string
}

export function PageHeader({ title, description, actions, className }: PageHeaderProps) {
  return (
    <div
      className={cn('flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}
    >
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
        {description && (
          <p className="mt-1 max-w-prose text-sm text-pretty text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
