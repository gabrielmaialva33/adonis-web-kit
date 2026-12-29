import { Check } from 'lucide-react'

interface Step {
  name: string
  check: string
  result: string
  /** What the client gets when the check fails. */
  otherwise?: string
}

/** The middleware chain of `GET /files`, in the order app/modules/web/routes.ts declares it. */
const STEPS: Step[] = [
  {
    name: 'Session',
    check: 'Verifies the signed access cookie',
    result: 'Marina Souza',
    otherwise: 'or sends you to sign in',
  },
  {
    name: 'Workspace',
    check: 'Confirms membership in the active workspace',
    result: 'Acme Studio',
    otherwise: 'or answers 403',
  },
  {
    name: 'Permission',
    check: 'Looks up files.list in the cached grants',
    result: 'Granted',
    otherwise: 'or answers 403',
  },
  { name: 'Query', check: 'Reads only rows with that tenant_id', result: '6 files' },
]

/** One request, followed from the browser to the query. */
export function RequestPath() {
  return (
    <figure className="dark overflow-hidden rounded-xl border bg-card text-foreground">
      <figcaption className="border-b px-5 py-4">
        <code className="text-sm font-medium">GET /files</code>
        <p className="mt-0.5 text-sm text-muted-foreground">
          What runs before a single row is read
        </p>
      </figcaption>
      <ol className="px-5 py-5">
        {STEPS.map(({ name, check, result, otherwise }, index) => (
          <li key={name} className="relative flex gap-4 pb-6 last:pb-0">
            {index < STEPS.length - 1 && (
              <span
                className="absolute start-3 top-7 bottom-1 w-px -translate-x-1/2 bg-border"
                aria-hidden
              />
            )}
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-soft-foreground">
              <Check className="size-3.5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <p className="font-medium">{name}</p>
                <p className="text-sm font-medium text-success-soft-foreground">{result}</p>
              </div>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {check}
                {otherwise && `, ${otherwise}`}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </figure>
  )
}
