import { ErrorPage } from '~/components/error_page'

export default function ServerErrorPage() {
  return (
    <ErrorPage
      status={500}
      title="The server could not finish this request"
      description="Nothing you typed caused it. Try again in a moment; if it keeps happening, tell whoever runs this application."
    />
  )
}
