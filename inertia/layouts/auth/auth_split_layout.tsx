import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { ThemeToggle } from '~/components/theme/theme_toggle'
import { Brand } from '~/layouts/main/brand'

interface Feature {
  title: string
  description: string
  icon: LucideIcon
}

interface AuthSplitLayoutProps {
  title: string
  subtitle: string
  panelTitle: string
  panelDescription: string
  features: Feature[]
  children: ReactNode
  footer?: ReactNode
}

/** Signed-out forms, with a panel beside them on wide screens that says what the kit handles. */
export function AuthSplitLayout({
  title,
  subtitle,
  panelTitle,
  panelDescription,
  features,
  children,
  footer,
}: AuthSplitLayoutProps) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_minmax(26rem,42%)]">
      <div className="flex flex-col px-6 py-6 sm:px-10">
        <header className="flex items-center justify-between">
          <Brand href="/" />
          <ThemeToggle />
        </header>

        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-pretty text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <p className="mt-6 text-center text-sm">{footer}</p>}
        </main>
      </div>

      {/* Dark in both themes: `dark` re-scopes the color tokens for this panel. */}
      <aside className="dark hidden flex-col justify-end border-s bg-card p-12 text-foreground lg:flex xl:p-16">
        <h2 className="max-w-md text-3xl font-semibold tracking-tight text-balance">
          {panelTitle}
        </h2>
        <p className="mt-3 max-w-md text-pretty text-muted-foreground">{panelDescription}</p>
        <ul className="mt-10 max-w-md divide-y border-t">
          {features.map(({ title: name, description, icon: Icon }) => (
            <li key={name} className="flex gap-4 py-4">
              <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
              <div>
                <p className="font-medium">{name}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}
