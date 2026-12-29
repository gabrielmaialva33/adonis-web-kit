import { Head, Link } from '@inertiajs/react'
import { Plus, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { Bar, BarChart, CartesianGrid, LabelList, XAxis } from 'recharts'

import { DateTime } from '~/components/date_time'
import { EmptyState } from '~/components/empty_state'
import { PageHeader } from '~/components/page_header'
import { RoleBadge } from '~/components/role_badge'
import { Button } from '~/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardHeading,
  CardTitle,
  CardToolbar,
} from '~/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '~/components/ui/chart'
import { UserAvatar } from '~/components/user_avatar'
import { useAuth } from '~/hooks/use_auth'
import { MainLayout } from '~/layouts'
import { formatNumber, pluralize } from '~/lib/format'

interface DashboardStats {
  totals: { users: number; tenants: number; files: number; roles: number }
  signups: { month: string; users: number }[]
  recentUsers: {
    id: number
    full_name: string
    email: string
    created_at: string | null
    roles: string[]
  }[]
}

interface DashboardPageProps {
  stats: DashboardStats
}

const chartConfig = {
  users: { label: 'New people', color: 'var(--chart-1)' },
} satisfies ChartConfig

interface Metric {
  label: string
  value: number
  link?: { href: string; label: string }
}

function Metrics({ items }: { items: Metric[] }) {
  return (
    <Card>
      {/* The 1px gaps over the border color draw the dividers in every grid shape. */}
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-border lg:grid-cols-4">
        {items.map(({ label, value, link }) => (
          <div key={label} className="flex flex-col bg-card p-5">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-3xl font-semibold tracking-tight">{formatNumber(value)}</dd>
            {link && (
              <dd className="mt-3">
                <Link
                  href={link.href}
                  className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  {link.label}
                </Link>
              </dd>
            )}
          </div>
        ))}
      </dl>
    </Card>
  )
}

function GrowthCard({ signups }: { signups: DashboardStats['signups'] }) {
  const joined = signups.reduce((total, { users }) => total + users, 0)

  return (
    <Card className="lg:col-span-3">
      <CardHeader className="py-4">
        <CardHeading>
          <CardTitle>New people per month</CardTitle>
          <CardDescription>
            {pluralize(joined, 'person', 'people')} joined in the last {signups.length} months
          </CardDescription>
        </CardHeading>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="aspect-auto h-72 w-full">
          <BarChart data={signups} margin={{ top: 24, left: 0, right: 0 }} accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar
              dataKey="users"
              fill="var(--color-users)"
              radius={[4, 4, 0, 0]}
              maxBarSize={48}
              isAnimationActive={false}
            >
              <LabelList
                dataKey="users"
                position="top"
                offset={8}
                fill="var(--foreground)"
                fontWeight={500}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

function RecentPeopleCard({
  people,
  action,
}: {
  people: DashboardStats['recentUsers']
  action?: ReactNode
}) {
  return (
    <Card className="lg:col-span-2">
      <CardHeader className="py-4">
        <CardHeading>
          <CardTitle>Recent people</CardTitle>
          <CardDescription>The latest to join this workspace</CardDescription>
        </CardHeading>
        {action && <CardToolbar>{action}</CardToolbar>}
      </CardHeader>
      <CardContent className="p-0">
        {people.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Nobody here yet"
            description="People show up here as soon as they join the workspace."
          />
        ) : (
          <ul className="divide-y">
            {people.map((person) => (
              <li key={person.id} className="flex items-center gap-3 px-5 py-3">
                <UserAvatar name={person.full_name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{person.full_name}</p>
                  <p className="truncate text-xs text-muted-foreground">{person.email}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  {person.roles[0] && <RoleBadge role={person.roles[0]} />}
                  <DateTime value={person.created_at} className="text-xs text-muted-foreground" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

export default function DashboardPage({ stats }: DashboardPageProps) {
  const { activeTenant, can } = useAuth()
  const { totals } = stats

  return (
    <div className="space-y-6">
      <Head title="Dashboard" />

      <PageHeader
        title="Dashboard"
        description={
          activeTenant
            ? `People and files in ${activeTenant.name}.`
            : 'Create a workspace to see its people and files here.'
        }
        actions={
          can('users.create') && (
            <Button asChild>
              <Link href="/users/create">
                <Plus aria-hidden />
                New user
              </Link>
            </Button>
          )
        }
      />

      <Metrics
        items={[
          { label: 'People in this workspace', value: totals.users },
          {
            label: 'Files in this workspace',
            value: totals.files,
            link: can('files.list') ? { href: '/files', label: 'Open files' } : undefined,
          },
          {
            label: 'Workspaces you belong to',
            value: totals.tenants,
            link: { href: '/settings?tab=workspaces', label: 'Manage workspaces' },
          },
          {
            label: 'Roles in the application',
            value: totals.roles,
            link: can('roles.list') ? { href: '/roles', label: 'Review roles' } : undefined,
          },
        ]}
      />

      <div className="grid items-start gap-6 lg:grid-cols-5">
        <GrowthCard signups={stats.signups} />
        <RecentPeopleCard
          people={stats.recentUsers}
          action={
            can('users.list') && (
              <Button variant="outline" size="sm" asChild>
                <Link href="/users">All users</Link>
              </Button>
            )
          }
        />
      </div>
    </div>
  )
}

DashboardPage.layout = (page: ReactNode) => <MainLayout>{page}</MainLayout>
