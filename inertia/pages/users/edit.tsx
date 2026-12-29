import { Head, Link, useForm } from '@inertiajs/react'
import type { FormEvent, ReactNode } from 'react'

import { Field } from '~/components/forms/field'
import { PageHeader } from '~/components/page_header'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardFooter } from '~/components/ui/card'
import { MainLayout } from '~/layouts'
import type { User } from '~/types'

interface EditUserPageProps {
  user: User
}

export default function EditUserPage({ user }: EditUserPageProps) {
  const { data, setData, put, processing, errors } = useForm({
    full_name: user.full_name || '',
  })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    put(`/users/${user.id}`)
  }

  return (
    <>
      <Head title={`Edit ${user.full_name}`} />

      <div className="space-y-6">
        <PageHeader
          title={user.full_name}
          description="Changes apply in every workspace this person belongs to."
        />

        <form onSubmit={handleSubmit}>
          <Card className="max-w-2xl">
            <CardContent className="space-y-5">
              <Field
                label="Full name"
                name="full_name"
                value={data.full_name}
                onChange={(event) => setData('full_name', event.target.value)}
                error={errors.full_name}
                autoComplete="name"
                required
              />
              <Field
                label="Email"
                name="email"
                type="email"
                value={user.email}
                hint="The sign-in email cannot be changed from this screen."
                disabled
                readOnly
              />
            </CardContent>
            <CardFooter className="justify-end gap-2 py-4">
              <Button variant="outline" asChild>
                <Link href="/users">Cancel</Link>
              </Button>
              <Button type="submit" disabled={processing}>
                {processing ? 'Saving…' : 'Save changes'}
              </Button>
            </CardFooter>
          </Card>
        </form>
      </div>
    </>
  )
}

EditUserPage.layout = (page: ReactNode) => <MainLayout>{page}</MainLayout>
