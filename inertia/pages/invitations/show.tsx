import { Head, Link, router, usePage } from '@inertiajs/react'
import { FolderOpen, MailCheck, Users } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { FormAlert } from '~/components/forms/form_alert'
import { ROLE_PHRASES, type WorkspaceRole } from '~/components/members'
import { Button } from '~/components/ui/button'
import { useApp } from '~/hooks/use_app'
import { useAuth } from '~/hooks/use_auth'
import { AuthSplitLayout } from '~/layouts/auth/auth_split_layout'

interface InvitationPageProps {
  token: string
  invitation: {
    email: string
    role: WorkspaceRole
    tenant_name: string
    invited_by: string | null
  } | null
}

export default function InvitationPage({ token, invitation }: InvitationPageProps) {
  const application = useApp()
  const { user } = useAuth()
  const { flash } = usePage().props as { flash?: { error?: string | null } }
  const [processing, setProcessing] = useState(false)

  const post = (path: string) =>
    router.post(
      path,
      {},
      { onStart: () => setProcessing(true), onFinish: () => setProcessing(false) }
    )

  let title = 'Invitation not available'
  let subtitle = 'It has expired, was revoked, or was already used. Ask for a new one.'
  let actions: ReactNode = (
    <Button size="lg" className="w-full" asChild>
      <Link href={user ? '/dashboard' : '/'}>{user ? 'Go to dashboard' : 'Go to home page'}</Link>
    </Button>
  )

  if (invitation) {
    title = `Join ${invitation.tenant_name}`
    subtitle = `${invitation.invited_by ?? 'Someone'} invited ${invitation.email} to join as ${ROLE_PHRASES[invitation.role]}.`

    if (!user) {
      actions = (
        <>
          <Button size="lg" className="w-full" asChild>
            <Link href="/register">Create account</Link>
          </Button>
          <Button size="lg" variant="outline" className="w-full" asChild>
            <Link href="/login">I have an account</Link>
          </Button>
        </>
      )
    } else if (user.email === invitation.email) {
      actions = (
        <Button
          size="lg"
          className="w-full"
          disabled={processing}
          onClick={() => post(`/invitations/${token}/accept`)}
        >
          {processing ? 'Joining…' : 'Join workspace'}
        </Button>
      )
    } else {
      actions = (
        <>
          <p className="text-sm text-pretty text-muted-foreground">
            You are signed in as{' '}
            <strong className="font-medium text-foreground">{user.email}</strong>, and this
            invitation is for another address. Sign out, then sign in with{' '}
            <strong className="font-medium text-foreground">{invitation.email}</strong>: you come
            back to this page.
          </p>
          <Button
            size="lg"
            variant="outline"
            className="w-full"
            disabled={processing}
            onClick={() => post('/logout')}
          >
            Sign out
          </Button>
        </>
      )
    }
  }

  return (
    <>
      <Head title={title} />
      <AuthSplitLayout
        title={title}
        subtitle={subtitle}
        panelTitle={`Work together on ${application.name}`}
        panelDescription="A workspace keeps its people and files apart from the others you belong to."
        features={[
          {
            title: 'Shared files',
            description: 'You see what the workspace has, and they see what you add',
            icon: FolderOpen,
          },
          {
            title: 'Your other workspaces stay',
            description: 'Joining this one changes nothing in them',
            icon: Users,
          },
          {
            title: 'Only for you',
            description: 'The link works once, for the invited address',
            icon: MailCheck,
          },
        ]}
      >
        <div className="space-y-3">
          <FormAlert message={flash?.error} />
          {actions}
        </div>
      </AuthSplitLayout>
    </>
  )
}
