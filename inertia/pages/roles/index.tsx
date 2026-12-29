import { Head } from '@inertiajs/react'
import { ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'

import { EmptyState } from '~/components/empty_state'
import { PageHeader } from '~/components/page_header'
import { RoleBadge } from '~/components/role_badge'
import { Badge } from '~/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardHeading,
  CardTitle,
} from '~/components/ui/card'
import { MainLayout } from '~/layouts'
import { pluralize } from '~/lib/format'
import { groupByResource } from '~/lib/permissions'

interface RolePermission {
  id: number
  name: string
  resource: string
  action: string
  context: string
}

interface RoleRow {
  id: number
  name: string
  slug: string
  description: string | null
  users_count: number
  permissions: RolePermission[]
}

interface RolesPageProps {
  roles: RoleRow[]
}

function RoleCard({ role }: { role: RoleRow }) {
  return (
    <Card>
      <CardHeader className="items-start py-4">
        <CardHeading>
          <CardTitle className="flex items-center gap-2">
            {role.name}
            <RoleBadge role={role.slug} />
          </CardTitle>
          {role.description && <CardDescription>{role.description}</CardDescription>}
        </CardHeading>
        <p className="text-sm text-muted-foreground">
          {pluralize(role.users_count, 'person', 'people')}
        </p>
      </CardHeader>
      <CardContent>
        {role.permissions.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Grants nothing on its own. People with this role only see public pages.
          </p>
        ) : (
          <dl className="space-y-3">
            {groupByResource(role.permissions).map(([resource, permissions]) => (
              <div key={resource} className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[7.5rem_1fr]">
                <dt className="text-sm text-muted-foreground capitalize">{resource}</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {permissions.map(({ id, action, context }) => (
                    <Badge key={id} variant="secondary">
                      {action}
                      {context !== 'any' && (
                        <span className="text-muted-foreground">{context} only</span>
                      )}
                    </Badge>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </CardContent>
    </Card>
  )
}

export default function RolesPage({ roles }: RolesPageProps) {
  return (
    <div className="space-y-6">
      <Head title="Roles" />

      <PageHeader
        title="Roles"
        description="Each role is a set of permissions. It applies to a person in every workspace."
      />

      {roles.length === 0 ? (
        <Card>
          <EmptyState
            icon={ShieldCheck}
            title="No roles yet"
            description="Run the role seeder to create the default ones."
          />
        </Card>
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-2">
          {roles.map((role) => (
            <RoleCard key={role.id} role={role} />
          ))}
        </div>
      )}
    </div>
  )
}

RolesPage.layout = (page: ReactNode) => <MainLayout>{page}</MainLayout>
