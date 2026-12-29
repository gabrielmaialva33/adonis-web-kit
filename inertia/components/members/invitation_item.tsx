import { router } from '@inertiajs/react'
import { Mail } from 'lucide-react'
import { useState } from 'react'

import { ConfirmDialog } from '~/components/confirm_dialog'
import { DateTime } from '~/components/date_time'
import { RoleBadge } from '~/components/role_badge'
import { Button } from '~/components/ui/button'
import type { Invitation } from './types'

interface InvitationItemProps {
  invitation: Invitation
  canManage: boolean
}

export function InvitationItem({ invitation, canManage }: InvitationItemProps) {
  const [revoking, setRevoking] = useState(false)
  const [processing, setProcessing] = useState(false)
  const progress = {
    preserveScroll: true,
    onStart: () => setProcessing(true),
    onFinish: () => {
      setProcessing(false)
      setRevoking(false)
    },
  }

  // Inviting the same address again renews the link and its expiry.
  const sendAgain = () =>
    router.post(
      '/members/invitations',
      { email: invitation.email, role: invitation.role },
      progress
    )

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 px-5 py-3.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Mail className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1 basis-44">
        <p className="truncate text-sm font-medium">{invitation.email}</p>
        <p className="text-xs text-muted-foreground">
          {invitation.is_expired ? 'Expired ' : 'Expires '}
          <DateTime value={invitation.expires_at} />
          {invitation.invited_by && `, invited by ${invitation.invited_by}`}
        </p>
      </div>
      <RoleBadge role={invitation.role} />
      {canManage && (
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={sendAgain} disabled={processing}>
            Send again
          </Button>
          <Button
            variant="destructive"
            appearance="ghost"
            size="sm"
            onClick={() => setRevoking(true)}
            disabled={processing}
          >
            Revoke
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={revoking}
        onOpenChange={setRevoking}
        title="Revoke this invitation?"
        description={`The link sent to ${invitation.email} stops working.`}
        confirmLabel="Revoke invitation"
        onConfirm={() => router.delete(`/members/invitations/${invitation.id}`, progress)}
        processing={processing}
      />
    </li>
  )
}
