import { useForm } from '@inertiajs/react'
import type { FormEvent } from 'react'

import { Field } from '~/components/forms/field'
import { Button } from '~/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog'
import { Label } from '~/components/ui/label'
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio-group'
import { ROLE_SUMMARIES, type WorkspaceRole } from './types'

interface InviteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The roles this person may give; ownership is never given by invitation. */
  roles: WorkspaceRole[]
}

export function InviteDialog({ open, onOpenChange, roles }: InviteDialogProps) {
  const { data, setData, post, processing, errors, reset, clearErrors } = useForm<{
    email: string
    role: WorkspaceRole
  }>({ email: '', role: 'member' })

  const changeOpen = (next: boolean) => {
    if (!next) {
      reset()
      clearErrors()
    }
    onOpenChange(next)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    post('/members/invitations', { preserveScroll: true, onSuccess: () => changeOpen(false) })
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite to the workspace</DialogTitle>
          <DialogDescription>
            We email a link that works for this address only, for 7 days.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit}>
          <div className="space-y-5">
            <Field
              label="Email"
              name="email"
              type="email"
              value={data.email}
              onChange={(event) => setData('email', event.target.value)}
              error={errors.email}
              placeholder="jane@example.com"
              autoComplete="off"
              required
            />
            {roles.length > 1 ? (
              <div className="space-y-2.5">
                <Label id="invite-role">Role</Label>
                <RadioGroup
                  aria-labelledby="invite-role"
                  value={data.role}
                  onValueChange={(role) => setData('role', role as WorkspaceRole)}
                >
                  {roles.map((role) => (
                    <div key={role} className="flex items-start gap-2.5">
                      <RadioGroupItem value={role} id={`invite-role-${role}`} className="mt-0.5" />
                      <Label htmlFor={`invite-role-${role}`} className="grid gap-1 font-normal">
                        <span className="font-medium capitalize">{role}</span>
                        <span className="text-muted-foreground">{ROLE_SUMMARIES[role]}</span>
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                They join as a member. Only an owner can invite admins.
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => changeOpen(false)} disabled={processing}>
              Cancel
            </Button>
            <Button type="submit" disabled={processing || !data.email.trim()}>
              {processing ? 'Sending…' : 'Send invitation'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
