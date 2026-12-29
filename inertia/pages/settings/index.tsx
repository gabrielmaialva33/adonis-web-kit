import { Head, router, useForm, usePage } from '@inertiajs/react'
import { useTheme } from 'next-themes'
import { Building2 } from 'lucide-react'
import type { FormEvent, ReactNode } from 'react'

import { MainLayout } from '~/layouts'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardHeading,
  CardTitle,
} from '~/components/ui/card'
import { Button } from '~/components/ui/button'
import { Badge } from '~/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { EmptyState } from '~/components/empty_state'
import { Field } from '~/components/forms/field'
import { FormAlert } from '~/components/forms/form_alert'
import { PageHeader } from '~/components/page_header'
import { THEMES } from '~/components/theme/theme_toggle'
import { useAuth } from '~/hooks/use_auth'
import { useHydrated } from '~/hooks/use_hydrated'
import { cn } from '~/lib/utils'

interface SettingsProfile {
  id: number
  full_name: string
  email: string
  username: string | null
}

interface SettingsPageProps {
  profile: SettingsProfile
}

const TABS = [
  { value: 'profile', label: 'Profile' },
  { value: 'appearance', label: 'Appearance' },
  { value: 'workspaces', label: 'Workspaces' },
  { value: 'account', label: 'Account' },
]

function ProfileTab({ profile }: { profile: SettingsProfile }) {
  const { data, setData, post, processing, errors, isDirty } = useForm({
    full_name: profile.full_name,
    username: profile.username ?? '',
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    post('/settings/profile', { preserveScroll: true })
  }

  return (
    <Card>
      <form onSubmit={submit}>
        <CardContent className="space-y-5">
          <Field
            label="Full name"
            name="full_name"
            value={data.full_name}
            onChange={(event) => setData('full_name', event.target.value)}
            error={errors.full_name}
            autoComplete="name"
            required
          />
          <Field
            label="Username"
            name="username"
            value={data.username}
            onChange={(event) => setData('username', event.target.value)}
            error={errors.username}
            hint="Optional. You can sign in with it instead of your email."
            autoComplete="username"
          />
          <Field
            label="Email"
            name="email"
            value={profile.email}
            hint="Used to sign in. It cannot be changed here."
            readOnly
          />
        </CardContent>
        <CardFooter className="justify-end py-4">
          <Button type="submit" disabled={processing || !isDirty}>
            {processing ? 'Saving…' : 'Save changes'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}

function AppearanceTab() {
  const { theme, setTheme } = useTheme()
  // The server does not know the stored theme, so nothing is marked before hydration.
  const selected = useHydrated() ? theme : undefined

  return (
    <Card>
      <CardHeader className="py-4">
        <CardHeading>
          <CardTitle>Theme</CardTitle>
          <CardDescription>Saved in this browser only.</CardDescription>
        </CardHeading>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-3">
        {THEMES.map(({ value, label, icon: Icon }) => (
          <Button
            key={value}
            variant="outline"
            aria-pressed={selected === value}
            onClick={() => setTheme(value)}
            className={cn(
              'h-auto flex-col gap-2.5 py-5',
              selected === value &&
                'border-primary bg-primary-soft text-primary-soft-foreground hover:bg-primary-soft'
            )}
          >
            <Icon className="size-5" aria-hidden />
            {label}
          </Button>
        ))}
      </CardContent>
    </Card>
  )
}

function NewWorkspaceForm() {
  const { data, setData, post, processing, errors, reset } = useForm({ name: '' })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    post('/settings/workspaces', { preserveScroll: true, onSuccess: () => reset() })
  }

  return (
    <Card>
      <form onSubmit={submit}>
        <CardContent>
          <Field
            label="New workspace"
            name="workspace_name"
            value={data.name}
            onChange={(event) => setData('name', event.target.value)}
            error={errors.name}
            hint="You become its owner, and it becomes your active workspace."
            placeholder="Acme Studio"
          />
        </CardContent>
        <CardFooter className="justify-end py-4">
          <Button type="submit" disabled={processing || !data.name.trim()}>
            {processing ? 'Creating…' : 'Create workspace'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}

function WorkspacesTab() {
  const { tenants, activeTenantId, can } = useAuth()

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="py-4">
          <CardHeading>
            <CardTitle>Your workspaces</CardTitle>
            <CardDescription>The dashboard and files follow the active one.</CardDescription>
          </CardHeading>
        </CardHeader>
        <CardContent className="p-0">
          {tenants.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="You are not in a workspace yet"
              description="A workspace keeps a team's people and files apart from the others."
            />
          ) : (
            <ul className="divide-y">
              {tenants.map((tenant) => (
                <li key={tenant.id} className="flex items-center gap-4 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{tenant.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{tenant.slug}</p>
                  </div>
                  {tenant.role && (
                    <span className="text-sm text-muted-foreground capitalize">{tenant.role}</span>
                  )}
                  {tenant.id === activeTenantId ? (
                    <Badge variant="success" appearance="light">
                      Active
                    </Badge>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        router.post(
                          '/tenant/switch',
                          { tenant_id: tenant.id },
                          { preserveScroll: true }
                        )
                      }
                    >
                      Switch
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {can('tenants.create') && <NewWorkspaceForm />}
    </div>
  )
}

function AccountTab() {
  const { errors: sharedErrors } = usePage().props as { errors?: Record<string, string> }
  const {
    data,
    setData,
    delete: deleteRequest,
    processing,
    errors,
  } = useForm({
    current_password: '',
    confirmation: '',
  })
  const confirmed = data.confirmation.trim().toUpperCase() === 'DELETE'

  const submit = (event: FormEvent) => {
    event.preventDefault()
    deleteRequest('/settings/account')
  }

  return (
    <Card>
      <CardHeader className="py-4">
        <CardHeading>
          <CardTitle>Delete account</CardTitle>
          <CardDescription className="max-w-prose">
            You lose access right away and your email becomes free for a new registration. The audit
            history stays, without your name. This cannot be undone.
          </CardDescription>
        </CardHeading>
      </CardHeader>
      <form onSubmit={submit}>
        <CardContent className="space-y-5">
          <FormAlert message={sharedErrors?.general} />
          <Field
            label="Current password"
            name="current_password"
            type="password"
            value={data.current_password}
            onChange={(event) => setData('current_password', event.target.value)}
            error={errors.current_password}
            autoComplete="current-password"
          />
          <Field
            label="Type DELETE to confirm"
            name="confirmation"
            value={data.confirmation}
            onChange={(event) => setData('confirmation', event.target.value)}
            error={errors.confirmation}
            autoComplete="off"
          />
        </CardContent>
        <CardFooter className="justify-end py-4">
          <Button
            type="submit"
            variant="destructive"
            disabled={processing || !data.current_password || !confirmed}
          >
            {processing ? 'Deleting…' : 'Delete my account'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}

export default function SettingsPage({ profile }: SettingsPageProps) {
  const { url } = usePage()
  const requested = new URL(url, 'http://localhost').searchParams.get('tab')
  const tab = TABS.some(({ value }) => value === requested) ? requested! : 'profile'

  // The tab lives in the URL, so reloading or sharing the link keeps it.
  const openTab = (value: string) =>
    router.replace({ url: `/settings?tab=${value}`, preserveState: true, preserveScroll: true })

  return (
    <div className="max-w-3xl space-y-6">
      <Head title="Settings" />

      <PageHeader title="Settings" description="Your profile, theme, workspaces and account." />

      <Tabs value={tab} onValueChange={openTab}>
        <TabsList variant="line" size="sm" className="mb-6 gap-6 overflow-x-auto">
          {TABS.map(({ value, label }) => (
            <TabsTrigger key={value} value={value} className="text-sm">
              {label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="profile">
          <ProfileTab profile={profile} />
        </TabsContent>
        <TabsContent value="appearance">
          <AppearanceTab />
        </TabsContent>
        <TabsContent value="workspaces">
          <WorkspacesTab />
        </TabsContent>
        <TabsContent value="account">
          <AccountTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}

SettingsPage.layout = (page: ReactNode) => <MainLayout>{page}</MainLayout>
