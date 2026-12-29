import { useHydrated } from '~/hooks/use_hydrated'
import { formatDate } from '~/lib/format'

interface DateTimeProps {
  value: string | null
  withTime?: boolean
  className?: string
}

/**
 * A date in the reader's time zone. The server cannot know that zone, so it
 * prints UTC and the browser switches to local time right after hydration.
 */
export function DateTime({ value, withTime, className }: DateTimeProps) {
  const hydrated = useHydrated()

  if (!value) return <span className={className}>—</span>

  return (
    <time dateTime={value} className={className}>
      {formatDate(value, { withTime, timeZone: hydrated ? undefined : 'UTC' })}
    </time>
  )
}
