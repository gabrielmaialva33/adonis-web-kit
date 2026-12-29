import { Link } from '@inertiajs/react'

import { useApp } from '~/hooks/use_app'
import { cn } from '~/lib/utils'

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8 shrink-0', className)} aria-hidden>
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <path
        d="M9.5 23 16 8.5 22.5 23M12 18.2h8"
        className="fill-none stroke-primary-foreground"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Brand({ href, className }: { href: string; className?: string }) {
  const { name } = useApp()

  return (
    <Link
      href={href}
      aria-label={name}
      className={cn('flex min-w-0 items-center gap-2.5', className)}
    >
      <BrandMark />
      <span className="truncate font-semibold tracking-tight rail:hidden">{name}</span>
    </Link>
  )
}
