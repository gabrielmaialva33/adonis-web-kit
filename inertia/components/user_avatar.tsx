import { Avatar, AvatarFallback } from '~/components/ui/avatar'
import { initialsOf } from '~/lib/format'
import { cn } from '~/lib/utils'

interface UserAvatarProps {
  name: string
  className?: string
}

/** A person's initials. Decorative: the name is always written next to it. */
export function UserAvatar({ name, className }: UserAvatarProps) {
  return (
    <Avatar className={cn('size-9', className)} aria-hidden>
      <AvatarFallback className="border-transparent bg-primary-soft font-medium text-primary-soft-foreground">
        {initialsOf(name)}
      </AvatarFallback>
    </Avatar>
  )
}
