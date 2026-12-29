import { ErrorPage } from '~/components/error_page'

export default function NotFoundPage() {
  return (
    <ErrorPage
      status={404}
      title="Page not found"
      description="The address may be mistyped, or the page was moved or removed."
    />
  )
}
