import { Badge, type BadgeProps } from '~/components/ui/badge'

/** One role, one color, on every page. Custom roles fall back to neutral. */
const ROLE_VARIANTS: Record<string, BadgeProps['variant']> = {
  root: 'destructive',
  admin: 'primary',
  editor: 'info',
  user: 'success',
  owner: 'warning',
}

interface RoleBadgeProps {
  /** Role slug or name; the color ignores case. */
  role: string
}

export function RoleBadge({ role }: RoleBadgeProps) {
  return (
    <Badge
      variant={ROLE_VARIANTS[role.toLowerCase()] ?? 'secondary'}
      appearance="light"
      size="sm"
      className="capitalize"
    >
      {role}
    </Badge>
  )
}
