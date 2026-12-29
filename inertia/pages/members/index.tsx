import { Head } from '@inertiajs/react'
import { UserPlus } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { ListPagination, type ListMeta } from '~/components/list_pagination'
import {
  InvitationItem,
  InvitationLinkDialog,
  InviteDialog,
  MemberItem,
  type Invitation,
  type Member,
  type NewInvitation,
  type WorkspaceRole,
} from '~/components/members'
import { PageHeader } from '~/components/page_header'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { useAuth } from '~/hooks/use_auth'
import { MainLayout } from '~/layouts'
import { pluralize } from '~/lib/format'

interface MembersPageProps {
  members: { meta: ListMeta; data: Member[] }
  invitations: Invitation[]
  manageableRoles: WorkspaceRole[]
  newInvitation: NewInvitation | null
}

export default function MembersPage({
  members,
  invitations,
  manageableRoles,
  newInvitation,
}: MembersPageProps) {
  const { user, activeTenant } = useAuth()
  const [inviting, setInviting] = useState(false)
  const canInvite = manageableRoles.includes('member')

  return (
    <div className="space-y-6">
      <Head title="Members" />

      <PageHeader
        title="Members"
        description={`Who can work in ${activeTenant?.name ?? 'the active workspace'}, and what they can manage.`}
        actions={
          canInvite && (
            <Button onClick={() => setInviting(true)}>
              <UserPlus aria-hidden />
              Invite
            </Button>
          )
        }
      />

      {invitations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{pluralize(invitations.length, 'pending invitation')}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y">
              {invitations.map((invitation) => (
                <InvitationItem
                  key={invitation.id}
                  invitation={invitation}
                  canManage={manageableRoles.includes(invitation.role)}
                />
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{pluralize(members.meta.total, 'member')}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ul className="divide-y">
            {members.data.map((member) => (
              <MemberItem
                key={member.id}
                member={member}
                isSelf={member.id === user?.id}
                manageableRoles={manageableRoles}
              />
            ))}
          </ul>
          <ListPagination href="/members" meta={members.meta} />
        </CardContent>
      </Card>

      {canInvite && (
        <InviteDialog
          open={inviting}
          onOpenChange={setInviting}
          roles={manageableRoles.filter((role) => role !== 'owner')}
        />
      )}
      <InvitationLinkDialog invitation={newInvitation} />
    </div>
  )
}

MembersPage.layout = (page: ReactNode) => <MainLayout>{page}</MainLayout>
