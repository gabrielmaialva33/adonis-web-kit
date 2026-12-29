import { Link, usePage } from '@inertiajs/react'
import { ChevronRight, LogOut, Menu, PanelLeft, Settings } from 'lucide-react'
import { Fragment, useEffect, useState } from 'react'

import { ThemeToggle } from '~/components/theme/theme_toggle'
import { Button } from '~/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '~/components/ui/sheet'
import { UserAvatar } from '~/components/user_avatar'
import { locate } from '~/config/menu'
import { useAuth } from '~/hooks/use_auth'
import { useSidebar } from '~/hooks/use_sidebar'
import { cn } from '~/lib/utils'
import { SidebarContent } from './sidebar'

function MobileMenu() {
  const { url } = usePage()
  const [open, setOpen] = useState(false)

  useEffect(() => setOpen(false), [url])

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" mode="icon" size="lg" className="lg:hidden" aria-label="Open menu">
          <Menu className="size-5" aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="w-72 max-w-[85vw] gap-0 bg-card p-0"
        aria-describedby={undefined}
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SidebarContent />
      </SheetContent>
    </Sheet>
  )
}

/** Starts at the scope of the page: the active workspace's name, or "All workspaces". */
function Breadcrumb() {
  const { url } = usePage()
  const { activeTenant } = useAuth()
  const location = locate(url)

  if (!location) return null

  const { group, item, page } = location
  const scope = group.scope === 'workspace' ? (activeTenant?.name ?? group.label) : group.label
  const crumbs = [
    { title: scope },
    { title: item.title, href: page ? item.href : undefined },
    ...(page ? [{ title: page.title }] : []),
  ]

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1
          return (
            <Fragment key={crumb.title}>
              {index > 0 && (
                <ChevronRight
                  className={cn('size-3.5 shrink-0', index === 1 && page && 'max-sm:hidden')}
                  aria-hidden
                />
              )}
              <li
                className={cn(
                  'truncate',
                  last && 'font-medium text-foreground',
                  // Three levels do not fit a phone; the scope is the one to spare.
                  index === 0 && page && 'max-sm:hidden'
                )}
                aria-current={last ? 'page' : undefined}
              >
                {crumb.href ? (
                  <Link href={crumb.href} className="hover:text-foreground">
                    {crumb.title}
                  </Link>
                ) : (
                  crumb.title
                )}
              </li>
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}

function UserMenu() {
  const { user } = useAuth()

  if (!user) {
    return (
      <Button variant="outline" asChild>
        <Link href="/login">Sign in</Link>
      </Button>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" mode="icon" size="lg" shape="circle" aria-label="Open user menu">
          <UserAvatar name={user.full_name} className="size-8" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <span className="block truncate text-sm font-medium text-foreground">
            {user.full_name}
          </span>
          <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/settings">
            <Settings aria-hidden />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/logout" method="post" as="button" className="w-full">
            <LogOut aria-hidden />
            Sign out
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function Header() {
  const { collapsed, toggle } = useSidebar()

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur-md sm:px-6">
      <MobileMenu />
      <Button
        variant="ghost"
        mode="icon"
        className="-ms-2 max-lg:hidden"
        onClick={toggle}
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        <PanelLeft aria-hidden />
      </Button>
      <Breadcrumb />
      <div className="ms-auto flex shrink-0 items-center gap-1">
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  )
}
