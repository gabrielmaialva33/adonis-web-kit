import { Link, router } from '@inertiajs/react'
import { Check, ChevronsUpDown, Plus } from 'lucide-react'

import { Button } from '~/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu'
import { useAuth } from '~/hooks/use_auth'
import { initialsOf } from '~/lib/format'

const WORKSPACE_SETTINGS = '/settings?tab=workspaces'

function WorkspaceMark({ name }: { name: string }) {
  return (
    <span
      className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-soft text-xs font-semibold text-primary-soft-foreground"
      aria-hidden
    >
      {initialsOf(name)}
    </span>
  )
}

/**
 * The active workspace, always in sight: it decides what every page under
 * "Workspace" shows, and switching it re-issues the session for the new one.
 */
export function WorkspaceSwitcher() {
  const { tenants, activeTenant, can } = useAuth()
  const canCreate = can('tenants.create')

  if (!activeTenant) {
    return (
      <Button variant="outline" className="h-12 w-full border-dashed rail:px-0" asChild>
        <Link href={WORKSPACE_SETTINGS} title="Set up a workspace">
          <Plus aria-hidden />
          <span className="rail:sr-only">Set up a workspace</span>
        </Link>
      </Button>
    )
  }

  const switchTo = (tenantId: number) => {
    if (tenantId === activeTenant.id) return
    router.post('/tenant/switch', { tenant_id: tenantId }, { preserveScroll: true })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="h-12 w-full justify-start gap-2.5 px-2 text-start rail:justify-center rail:border-transparent rail:px-0 rail:shadow-none"
          aria-label={`Workspace: ${activeTenant.name}. Switch workspace`}
        >
          <WorkspaceMark name={activeTenant.name} />
          <span className="min-w-0 flex-1 rail:hidden">
            <span className="block truncate text-sm leading-tight font-medium">
              {activeTenant.name}
            </span>
            {activeTenant.role && (
              <span className="block truncate text-xs leading-tight font-normal text-muted-foreground capitalize">
                {activeTenant.role}
              </span>
            )}
          </span>
          <ChevronsUpDown className="size-4 rail:hidden" aria-hidden />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel>Switch workspace</DropdownMenuLabel>
        {tenants.map((tenant) => (
          <DropdownMenuItem
            key={tenant.id}
            onSelect={() => switchTo(tenant.id)}
            className="gap-2.5"
          >
            <WorkspaceMark name={tenant.name} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{tenant.name}</span>
              {tenant.role && (
                <span className="block text-xs text-muted-foreground capitalize">
                  {tenant.role}
                </span>
              )}
            </span>
            {tenant.id === activeTenant.id && (
              <Check className="text-primary" aria-label="Active workspace" />
            )}
          </DropdownMenuItem>
        ))}
        {canCreate && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={WORKSPACE_SETTINGS}>
                <Plus aria-hidden />
                New workspace
              </Link>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
