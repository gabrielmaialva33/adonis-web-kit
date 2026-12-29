import { ErrorPage } from '~/components/error_page'

export default function ForbiddenPage() {
  return (
    <ErrorPage
      status={403}
      title="You do not have access to this page"
      description="Your role does not include the permission it requires, or it belongs to another workspace. An administrator can change that."
    />
  )
}
