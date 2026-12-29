import { FormEvent } from 'react'
import { useForm, usePage } from '@inertiajs/react'
import { Loader2, Lock } from 'lucide-react'

import { Field } from '~/components/forms/field'
import { FormAlert } from '~/components/forms/form_alert'
import { Button } from '~/components/ui/button'

interface ResetPasswordFormProps {
  token: string
}

interface SharedProps {
  errors?: Record<string, string>
  flash?: { error?: string | null }
}

export default function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const { errors: sharedErrors, flash } = usePage().props as SharedProps
  const { data, setData, post, processing, errors } = useForm({
    token,
    password: '',
    password_confirmation: '',
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    post('/reset-password')
  }

  if (!token) {
    return <FormAlert message="This reset link is missing its token. Request a new one." />
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <FormAlert message={sharedErrors?.general ?? flash?.error} />

      <Field
        label="New password"
        id="password"
        type="password"
        name="password"
        value={data.password}
        onChange={(event) => setData('password', event.target.value)}
        error={errors.password}
        hint="Must be at least 8 characters"
        required
        autoComplete="new-password"
        leftIcon={<Lock className="size-4" />}
      />

      <Field
        label="Confirm new password"
        id="password_confirmation"
        type="password"
        name="password_confirmation"
        value={data.password_confirmation}
        onChange={(event) => setData('password_confirmation', event.target.value)}
        error={errors.password_confirmation}
        required
        autoComplete="new-password"
        leftIcon={<Lock className="size-4" />}
      />

      <Button type="submit" variant="primary" disabled={processing} className="w-full" size="lg">
        {processing && <Loader2 className="size-4 animate-spin" />}
        Reset password
      </Button>
    </form>
  )
}
