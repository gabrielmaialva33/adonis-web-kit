import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

import { Button } from '~/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog'
import { Input } from '~/components/ui/input'
import { useCopyToClipboard } from '~/hooks/use_copy_to_clipboard'
import type { NewInvitation } from './types'

/** Opens by itself whenever the page brings the link of a new invitation. */
export function InvitationLinkDialog({ invitation }: { invitation: NewInvitation | null }) {
  const [closedUrl, setClosedUrl] = useState<string | null>(null)
  const { isCopied, copyToClipboard } = useCopyToClipboard()

  if (!invitation) return null

  return (
    <Dialog
      open={invitation.url !== closedUrl}
      onOpenChange={(open) => !open && setClosedUrl(invitation.url)}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {invitation.email_queued ? 'Invitation sent' : 'Invitation created'}
          </DialogTitle>
          <DialogDescription>
            {invitation.email_queued ? (
              <>
                We are emailing <strong className="font-medium">{invitation.email}</strong>. You can
                also share the link yourself.
              </>
            ) : (
              <>
                The email could not be sent. Share this link with{' '}
                <strong className="font-medium">{invitation.email}</strong>.
              </>
            )}
          </DialogDescription>
        </DialogHeader>
        <div className="flex gap-2">
          <Input
            aria-label="Invitation link"
            value={invitation.url}
            onFocus={(event) => event.target.select()}
            readOnly
          />
          <Button onClick={() => copyToClipboard(invitation.url)} className="shrink-0">
            {isCopied ? <Check aria-hidden /> : <Copy aria-hidden />}
            <span aria-live="polite">{isCopied ? 'Copied' : 'Copy link'}</span>
          </Button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          This is the only time the link is shown. Need it later? Send the invitation again to get a
          new one.
        </p>
      </DialogContent>
    </Dialog>
  )
}
