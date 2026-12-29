import type { ReactNode } from 'react'

import { Toaster } from '~/components/ui/sonner'
import { QueryProvider } from '~/providers/query_provider'
import { ThemeProvider } from '~/providers/theme_provider'

/** Providers around every page. Shared by app.tsx and ssr.tsx so both render the same tree. */
export function Root({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <QueryProvider>{children}</QueryProvider>
      <Toaster position="top-right" />
    </ThemeProvider>
  )
}
