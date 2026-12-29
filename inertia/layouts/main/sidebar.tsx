import { Link, usePage } from '@inertiajs/react'

import { MENU, isActive } from '~/config/menu'
import { useApp } from '~/hooks/use_app'
import { useAuth } from '~/hooks/use_auth'
import { cn } from '~/lib/utils'
import { Brand } from './brand'
import { WorkspaceSwitcher } from './workspace_switcher'

function Navigation() {
  const { url } = usePage()
  const { demoPagesEnabled } = useApp()
  const { can } = useAuth()

  const groups = MENU.filter(({ scope }) => scope !== 'development' || demoPagesEnabled)
    .map((group) => ({
      ...group,
      items: group.items.filter(({ permission }) => !permission || can(permission)),
    }))
    .filter(({ items }) => items.length > 0)

  return (
    <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 pb-4">
      {groups.map((group) => (
        <div key={group.scope} className="mt-5 first:mt-2">
          <p className="mb-1.5 px-3 text-xs font-medium text-muted-foreground rail:sr-only">
            {group.label}
          </p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = isActive(url, item.href)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    title={item.title}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex h-9 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors max-lg:h-10 rail:justify-center rail:px-0',
                      active
                        ? 'bg-primary-soft text-primary-soft-foreground'
                        : 'text-secondary-foreground hover:bg-accent hover:text-accent-foreground [&_svg]:text-muted-foreground'
                    )}
                  >
                    <item.icon className="size-4.5 shrink-0" aria-hidden />
                    <span className="truncate rail:sr-only">{item.title}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

/** Shared by the desktop sidebar and the phone drawer. */
export function SidebarContent() {
  return (
    <>
      <div className="flex h-16 shrink-0 items-center px-5 rail:justify-center rail:px-0">
        <Brand href="/dashboard" />
      </div>
      <div className="px-3 pb-2">
        <WorkspaceSwitcher />
      </div>
      <Navigation />
    </>
  )
}

export function Sidebar() {
  return (
    <aside
      data-rail
      className="fixed inset-y-0 start-0 z-30 hidden w-(--sidebar-width) flex-col border-e bg-card transition-[width] duration-200 lg:flex"
    >
      <SidebarContent />
    </aside>
  )
}
