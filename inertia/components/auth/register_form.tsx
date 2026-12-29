import { FormEvent } from 'react'
import { useForm, usePage } from '@inertiajs/react'
import { Loader2 } from 'lucide-react'

import { Button } from '~/components/ui/button'
import { Field } from '~/components/forms/field'
import { FormAlert } from '~/components/forms/form_alert'

interface RegisterFormProps {
  /** Filled in for someone who comes from an invitation. */
  email?: string
}

export function RegisterForm({ email = '' }: RegisterFormProps) {
  const { errors: sharedErrors } = usePage().props as { errors?: Record<string, string> }
  const { data, setData, post, processing, errors } = useForm({
    full_name: '',
    email,
    username: '',
    password: '',
    password_confirmation: '',
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    post('/register')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormAlert message={sharedErrors?.general} />

      <Field
        label="Full name"
        type="text"
        name="full_name"
        value={data.full_name}
        onChange={(e) => setData('full_name', e.target.value)}
        error={errors.full_name}
        placeholder="John Doe"
        required
        autoComplete="name"
      />

      <Field
        label="Email"
        type="email"
        name="email"
        value={data.email}
        onChange={(e) => setData('email', e.target.value)}
        error={errors.email}
        placeholder="john@example.com"
        required
        autoComplete="email"
      />

      <Field
        label="Username (optional)"
        type="text"
        name="username"
        value={data.username}
        onChange={(e) => setData('username', e.target.value)}
        error={errors.username}
        placeholder="johndoe"
        autoComplete="username"
      />

      <Field
        label="Password"
        type="password"
        name="password"
        value={data.password}
        onChange={(e) => setData('password', e.target.value)}
        error={errors.password}
        hint="Must be at least 8 characters"
        required
        autoComplete="new-password"
      />

      <Field
        label="Confirm password"
        type="password"
        name="password_confirmation"
        value={data.password_confirmation}
        onChange={(e) => setData('password_confirmation', e.target.value)}
        error={errors.password_confirmation}
        required
        autoComplete="new-password"
      />

      <Button type="submit" variant="primary" disabled={processing} className="w-full" size="lg">
        {processing && <Loader2 className="size-4 animate-spin" />}
        Create account
      </Button>
    </form>
  )
}

export default RegisterForm
