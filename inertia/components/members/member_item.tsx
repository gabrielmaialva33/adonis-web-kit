import { router } from '@inertiajs/react'
import { LogOut, MoreHorizontal, UserCog, UserX } from 'lucide-react'
import { useState } from 'react'

import { ConfirmDialog } from '~/components/confirm_dialog'
import { DateTime } from '~/components/date_time'
import { RoleBadge } from '~/components/role_badge'
import { Button } from '~/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu'
import { UserAvatar } from '~/components/user_avatar'
import type { Member, WorkspaceRole } from './types'

interface MemberItemProps {
  member: Member
  isSelf: boolean
  /** Roles the reader can act on and hand out: the server applies the same rule. */
  manageableRoles: WorkspaceRole[]
}

type Question = 'remove' | 'make-owner'

const ARTICLES: Record<WorkspaceRole, string> = {
  owner: 'an owner',
  admin: 'an admin',
  member: 'a member',
}

export function MemberItem({ member, isSelf, manageableRoles }: MemberItemProps) {
  const [question, setQuestion] = useState<Question | null>(null)
  const [processing, setProcessing] = useState(false)

  const canManage = manageableRoles.includes(member.role)
  const otherRoles = canManage ? manageableRoles.filter((role) => role !== member.role) : []

  const visit = {
    preserveScroll: true,
    onStart: () => setProcessing(true),
    onFinish: () => {
      setProcessing(false)
      setQuestion(null)
    },
  }
  const changeRole = (role: WorkspaceRole) => router.put(`/members/${member.id}`, { role }, visit)

  return (
    <li className="flex items-center gap-3 px-5 py-3.5">
      <UserAvatar name={member.full_name} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">
          {member.full_name}
          {isSelf && <span className="font-normal text-muted-foreground"> (you)</span>}
        </p>
        <p className="truncate text-xs text-muted-foreground">{member.email}</p>
      </div>
      <p className="hidden text-xs text-muted-foreground md:block">
        Joined <DateTime value={member.joined_at} />
      </p>
      <RoleBadge role={member.role} />

      {canManage || isSelf ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" mode="icon" aria-label={`Actions for ${member.full_name}`}>
              <MoreHorizontal aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {otherRoles.map((role) => (
              <DropdownMenuItem
                key={role}
                onSelect={() => (role === 'owner' ? setQuestion('make-owner') : changeRole(role))}
              >
                <UserCog aria-hidden />
                Make {ARTICLES[role]}
              </DropdownMenuItem>
            ))}
            {otherRoles.length > 0 && <DropdownMenuSeparator />}
            <DropdownMenuItem variant="destructive" onSelect={() => setQuestion('remove')}>
              {isSelf ? <LogOut aria-hidden /> : <UserX aria-hidden />}
              {isSelf ? 'Leave workspace' : 'Remove from workspace'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        // Keeps the badges aligned with the rows that have a menu.
        manageableRoles.length > 0 && <span className="size-8.5 shrink-0" aria-hidden />
      )}

      <ConfirmDialog
        open={question === 'make-owner'}
        onOpenChange={(open) => !open && setQuestion(null)}
        title={`Make ${member.full_name} an owner?`}
        description="Owners manage everyone in the workspace, including you."
        confirmLabel="Make owner"
        onConfirm={() => changeRole('owner')}
        processing={processing}
      />
      <ConfirmDialog
        open={question === 'remove'}
        onOpenChange={(open) => !open && setQuestion(null)}
        title={isSelf ? 'Leave this workspace?' : `Remove ${member.full_name}?`}
        description={
          isSelf
            ? 'You lose access to its files right away. To come back, you need a new invitation.'
            : 'They lose access to the workspace right away. The files they added stay.'
        }
        confirmLabel={isSelf ? 'Leave workspace' : 'Remove from workspace'}
        onConfirm={() => router.delete(`/members/${member.id}`, visit)}
        processing={processing}
      />
    </li>
  )
}
