import { Head, Link } from '@inertiajs/react'

import { RequestPath } from '~/components/request_path'
import { ThemeToggle } from '~/components/theme/theme_toggle'
import { Button } from '~/components/ui/button'
import { useApp } from '~/hooks/use_app'
import { Brand } from '~/layouts/main/brand'

const FEATURES = [
  {
    title: 'Accounts',
    description:
      'Sign-up, sign-in, email verification, password reset and account deletion. HTTP-only JWT cookies for the browser, rotating refresh tokens for the API.',
  },
  {
    title: 'Workspaces',
    description:
      'People belong to many workspaces and switch between them. Every request checks membership before it reads or writes.',
  },
  {
    title: 'Roles and permissions',
    description:
      'Roles that inherit from each other, direct grants and "own records only" permissions, cached in Redis and checked again on the server.',
  },
  {
    title: 'Files',
    description:
      'Uploads scoped to the workspace, on local disk, S3, Spaces, R2 or Google Cloud Storage.',
  },
  {
    title: 'Code by domain',
    description:
      'Each module keeps its controllers, services, repositories, models, validators and routes together.',
  },
  {
    title: 'Tests that run the real thing',
    description:
      'Japa against PostgreSQL and Redis, Playwright in the browser and Vitest for components, all in CI.',
  },
]

function Commands({ repository }: { repository: string }) {
  return (
    <pre className="dark overflow-x-auto rounded-xl border bg-card p-5 text-sm leading-7 text-foreground">
      <code>{`git clone ${repository} adonis-web-kit
cd adonis-web-kit
pnpm install
cp .env.example .env
pnpm ace generate:key
docker compose up -d postgres redis mailpit
pnpm ace migration:run
pnpm ace db:seed
pnpm dev`}</code>
    </pre>
  )
}

export default function HomePage() {
  const { name, sourceUrl } = useApp()

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6">
      <Head title={`${name}: AdonisJS, React and Inertia starter`} />

      <header className="flex h-20 items-center justify-between gap-4">
        <Brand href="/" />
        <nav aria-label="Main" className="flex items-center gap-1">
          <Button variant="ghost" className="max-sm:hidden" asChild>
            <a href="/docs">API reference</a>
          </Button>
          {sourceUrl && (
            <Button variant="ghost" className="max-md:hidden" asChild>
              <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
                Source code
              </a>
            </Button>
          )}
          <ThemeToggle />
          <Button variant="outline" className="ms-2" asChild>
            <Link href="/login">Sign in</Link>
          </Button>
        </nav>
      </header>

      <main className="flex-1">
        <section className="grid items-center gap-12 py-14 lg:grid-cols-[1.15fr_1fr] lg:py-24">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              The multi-tenant part of your product, already built
            </h1>
            <p className="mt-5 max-w-lg text-lg text-pretty text-muted-foreground">
              A full-stack starter on AdonisJS, React and Inertia. Accounts, workspaces, permissions
              and files work from the first run, so you start on what makes your product yours.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/register">Create an account</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="#run-it">Run it locally</a>
              </Button>
            </div>
          </div>
          <RequestPath />
        </section>

        <section className="border-t py-16">
          <h2 className="text-2xl font-semibold tracking-tight">What is in the kit</h2>
          <dl className="mt-10 grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ title, description }) => (
              <div key={title}>
                <dt className="font-semibold">{title}</dt>
                <dd className="mt-1.5 text-sm leading-6 text-pretty text-muted-foreground">
                  {description}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          id="run-it"
          className="grid scroll-mt-8 items-start gap-8 border-t py-16 lg:grid-cols-[1fr_1.4fr]"
        >
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Run it locally</h2>
            <p className="mt-3 max-w-prose text-pretty text-muted-foreground">
              Docker Compose brings PostgreSQL, Redis and a Mailpit inbox. When the server is up,
              create an account and you get a workspace of your own.
            </p>
          </div>
          <Commands repository={sourceUrl ?? '<repository-url>'} />
        </section>
      </main>

      <footer className="flex flex-wrap justify-between gap-4 border-t py-8 text-sm text-muted-foreground">
        <p>{name}, MIT licensed</p>
        <a href="/docs" className="hover:text-foreground">
          API reference
        </a>
      </footer>
    </div>
  )
}
