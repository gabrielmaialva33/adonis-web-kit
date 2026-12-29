import { Head, Link } from '@inertiajs/react'
import { ShieldCheck, Users, Zap } from 'lucide-react'

import { LoginForm } from '~/components/auth'
import { useApp } from '~/hooks/use_app'
import { AuthSplitLayout } from '~/layouts/auth/auth_split_layout'

export default function LoginPage({ email }: { email?: string }) {
  const application = useApp()

  return (
    <>
      <Head title="Sign in" />
      <AuthSplitLayout
        title="Sign in"
        subtitle="Use the email or username of your account."
        panelTitle={`Welcome back to ${application.name}`}
        panelDescription="You come back to the workspace you belong to, with the access your role gives you."
        features={[
          {
            title: 'Access by role',
            description: 'You only see what your role allows',
            icon: ShieldCheck,
          },
          {
            title: 'Many workspaces',
            description: 'Switch between them from the sidebar',
            icon: Users,
          },
          {
            title: 'Your account, your call',
            description: 'Recover the password or delete the account yourself',
            icon: Zap,
          },
        ]}
        footer={
          <>
            <span className="text-muted-foreground">Don&apos;t have an account? </span>
            <Link href="/register" className="font-medium text-primary hover:underline">
              Sign up
            </Link>
          </>
        }
      >
        <LoginForm email={email} />
      </AuthSplitLayout>
    </>
  )
}
