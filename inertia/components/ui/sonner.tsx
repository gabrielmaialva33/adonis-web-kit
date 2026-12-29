import * as React from 'react'
import { useTheme } from 'next-themes'
import { Toaster as Sonner } from 'sonner'

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = 'system' } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps['theme']}
      className="group toaster [&_[data-type=error]>[data-icon]]:text-destructive [&_[data-type=info]>[data-icon]]:text-info [&_[data-type=success]>[data-icon]]:text-success [&_[data-type=warning]>[data-icon]]:text-warning"
      style={
        {
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
          '--border-radius': 'var(--radius)',
          'fontFamily': 'inherit',
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
