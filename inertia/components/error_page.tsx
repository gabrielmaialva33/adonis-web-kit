import { Head, Link } from '@inertiajs/react'
import { ArrowLeft } from 'lucide-react'

import { Button } from '~/components/ui/button'
import { useAuth } from '~/hooks/use_auth'
import { Brand } from '~/layouts/main/brand'

interface ErrorPageProps {
  status: number
  title: string
  description: string
}

/** Full-page error: what happened and where to go from here. */
export function ErrorPage({ status, title, description }: ErrorPageProps) {
  const { isAuthenticated } = useAuth()
  const home = isAuthenticated
    ? { href: '/dashboard', label: 'Go to dashboard' }
    : { href: '/', label: 'Go to home page' }

  return (
    <div className="flex min-h-screen flex-col px-6 py-6 sm:px-10">
      <Head title={title} />
      <Brand href={home.href} className="self-start" />
      <main className="flex flex-1 flex-col items-start justify-center pb-24 sm:mx-auto sm:w-full sm:max-w-xl">
        <p className="text-7xl font-semibold tracking-tighter text-primary">{status}</p>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 max-w-prose text-pretty text-muted-foreground">{description}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" asChild>
            <Link href={home.href}>{home.label}</Link>
          </Button>
          <Button size="lg" variant="outline" onClick={() => window.history.back()}>
            <ArrowLeft aria-hidden />
            Go back
          </Button>
        </div>
      </main>
    </div>
  )
}
