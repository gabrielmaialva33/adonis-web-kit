import { Link } from '@inertiajs/react'

import { Button } from '~/components/ui/button'

export interface ListMeta {
  total: number
  perPage: number
  currentPage: number
  lastPage: number
  firstPage: number
}

interface ListPaginationProps {
  /** Path of the list; the page number goes in the query. */
  href: string
  meta: ListMeta
}

export function ListPagination({ href, meta }: ListPaginationProps) {
  if (meta.lastPage <= 1) return null

  return (
    <nav aria-label="Pages" className="flex items-center justify-between border-t px-5 py-4">
      <p className="text-sm text-muted-foreground">
        Page {meta.currentPage} of {meta.lastPage}
      </p>
      <div className="flex gap-2">
        {meta.currentPage > meta.firstPage && (
          <Button variant="outline" size="sm" asChild>
            <Link href={`${href}?page=${meta.currentPage - 1}`} preserveScroll>
              Previous
            </Link>
          </Button>
        )}
        {meta.currentPage < meta.lastPage && (
          <Button variant="outline" size="sm" asChild>
            <Link href={`${href}?page=${meta.currentPage + 1}`} preserveScroll>
              Next
            </Link>
          </Button>
        )}
      </div>
    </nav>
  )
}
