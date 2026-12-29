import { Head, Link } from '@inertiajs/react'
import { Layers, Lock, Rocket } from 'lucide-react'

import { RegisterForm } from '~/components/auth'
import { useApp } from '~/hooks/use_app'
import { AuthSplitLayout } from '~/layouts/auth/auth_split_layout'

interface RegisterPageProps {
  errors?: Record<string, string>
}

export default function RegisterPage({ errors }: RegisterPageProps) {
  const application = useApp()

  return (
    <>
      <Head title="Create account" />
      <AuthSplitLayout
        title="Create account"
        subtitle="It takes a minute. We email you a link to confirm the address."
        panelTitle={`Join ${application.name}`}
        panelDescription="Your account starts with a workspace of its own, ready for files and people."
        features={[
          {
            title: 'Secure by default',
            description: 'Passwords are hashed and never stored as typed',
            icon: Lock,
          },
          {
            title: 'Kept apart',
            description: 'Files stay inside the workspace they were added to',
            icon: Layers,
          },
          {
            title: 'Nothing to set up',
            description: 'Sign in and start using it',
            icon: Rocket,
          },
        ]}
        footer={
          <>
            <span className="text-muted-foreground">Already have an account? </span>
            <Link href="/login" className="font-medium text-primary hover:underline">
              Sign in
            </Link>
          </>
        }
      >
        <RegisterForm errors={errors} />
      </AuthSplitLayout>
    </>
  )
}
