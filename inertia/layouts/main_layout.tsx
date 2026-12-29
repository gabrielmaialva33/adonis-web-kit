import type { ReactNode } from 'react'

import { FlashToasts } from '~/components/flash_toasts'
import { Header } from './main/header'
import { Sidebar } from './main/sidebar'

interface MainLayoutProps {
  children: ReactNode
}

/**
 * Shell of the signed-in pages. Attach it as a persistent layout so the
 * sidebar keeps its scroll and open menus between visits:
 *
 *   Page.layout = (page: ReactNode) => <MainLayout>{page}</MainLayout>
 */
export function MainLayout({ children }: MainLayoutProps) {
  return (
    <>
      <a
        href="#content"
        className="fixed start-4 top-3 z-50 -translate-y-20 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:translate-y-0"
      >
        Skip to content
      </a>
      <Sidebar />
      <div className="transition-[padding] duration-200 lg:ps-(--sidebar-width)">
        <Header />
        <main
          id="content"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl p-4 outline-none sm:p-6 lg:p-8"
        >
          {children}
        </main>
      </div>
      <FlashToasts />
    </>
  )
}
