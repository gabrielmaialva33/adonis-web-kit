import { router, usePage } from '@inertiajs/react'
import { useEffect, useRef } from 'react'
import { toast } from 'sonner'

type Flash = Partial<Record<'success' | 'error' | 'warning' | 'info', string | null>>

const TYPES = ['error', 'warning', 'success', 'info'] as const

/**
 * Shows the server's flash messages as toasts.
 *
 * It listens to visits rather than to the props: going back restores old props
 * and would repeat old toasts. A partial reload keeps the previous `flash`
 * object, hence the identity check.
 */
export function FlashToasts() {
  const { flash } = usePage().props as { flash?: Flash }
  const shown = useRef<Flash | undefined>(undefined)
  const initial = useRef(flash)

  useEffect(() => {
    const show = (next?: Flash) => {
      if (!next || next === shown.current) return
      shown.current = next
      for (const type of TYPES) {
        const message = next[type]
        // Problems stay longer: they say what to fix.
        if (message) toast[type](message, { duration: type === 'success' ? 4000 : 8000 })
      }
    }

    show(initial.current)
    return router.on('success', (event) => show(event.detail.page.props.flash as Flash))
  }, [])

  return null
}
