import { Head } from '@inertiajs/react'
import { Search } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'

import { EmptyState } from '~/components/empty_state'
import { PageHeader } from '~/components/page_header'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card } from '~/components/ui/card'
import { Input, InputWrapper } from '~/components/ui/input'
import { MainLayout } from '~/layouts'
import { pluralize } from '~/lib/format'
import { groupByResource } from '~/lib/permissions'

interface PermissionRow {
  id: number
  name: string
  resource: string
  action: string
  context: string
  description: string | null
}

interface PermissionsPageProps {
  permissions: PermissionRow[]
}

export default function PermissionsPage({ permissions }: PermissionsPageProps) {
  const [search, setSearch] = useState('')

  const groups = useMemo(() => {
    const term = search.trim().toLowerCase()
    return groupByResource(
      permissions.filter(({ name, resource, action, context }) =>
        `${name} ${resource} ${action} ${context}`.toLowerCase().includes(term)
      )
    )
  }, [permissions, search])

  return (
    <div className="space-y-6">
      <Head title="Permissions" />

      <PageHeader
        title="Permissions"
        description="Everything a role can grant. Check them in code by name, as in can('files.create')."
      />

      <Card>
        <div className="border-b p-4">
          <InputWrapper className="max-w-sm">
            <Search aria-hidden />
            <Input
              type="search"
              aria-label="Search permissions"
              placeholder="Search by resource or action"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </InputWrapper>
        </div>

        {groups.length === 0 ? (
          <EmptyState
            icon={Search}
            title={`No permissions match “${search}”`}
            description="Try a resource such as files, or an action such as update."
            action={
              <Button variant="outline" onClick={() => setSearch('')}>
                Clear search
              </Button>
            }
          />
        ) : (
          <div className="divide-y">
            {groups.map(([resource, items]) => (
              <section
                key={resource}
                aria-labelledby={`resource-${resource}`}
                className="grid gap-x-6 gap-y-3 p-5 md:grid-cols-[11rem_1fr]"
              >
                <div>
                  <h2 id={`resource-${resource}`} className="font-semibold capitalize">
                    {resource}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {pluralize(items.length, 'permission')}
                  </p>
                </div>
                <ul className="space-y-2.5">
                  {items.map(({ id, name, context, description }) => (
                    <li
                      key={id}
                      className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-sm"
                    >
                      <code className="font-medium sm:w-52 sm:shrink-0">{name}</code>
                      <span className="min-w-0 flex-1 text-muted-foreground">{description}</span>
                      {context !== 'any' && (
                        <Badge variant="info" appearance="light" size="sm">
                          {context} only
                        </Badge>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

PermissionsPage.layout = (page: ReactNode) => <MainLayout>{page}</MainLayout>
