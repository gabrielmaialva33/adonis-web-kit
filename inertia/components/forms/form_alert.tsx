import { CircleAlert, CircleCheck } from 'lucide-react'

import { Alert, AlertContent, AlertDescription, AlertIcon } from '~/components/ui/alert'

interface FormAlertProps {
  message?: string | null
  variant?: 'destructive' | 'success'
}

/** The outcome of a whole form, as opposed to the error of one field. */
export function FormAlert({ message, variant = 'destructive' }: FormAlertProps) {
  if (!message) return null
  const Icon = variant === 'success' ? CircleCheck : CircleAlert

  return (
    <Alert variant={variant} appearance="light" role={variant === 'success' ? 'status' : 'alert'}>
      <AlertIcon>
        <Icon />
      </AlertIcon>
      <AlertContent>
        <AlertDescription>{message}</AlertDescription>
      </AlertContent>
    </Alert>
  )
}
