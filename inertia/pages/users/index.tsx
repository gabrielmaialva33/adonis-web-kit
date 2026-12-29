import { Head, Link, router } from '@inertiajs/react'
import { useMemo, useState, type ReactNode } from 'react'
import {
  createColumnHelper,
  useTable,
  type OnChangeFn,
  type PaginationState,
  type SortingState,
} from '@tanstack/react-table'
import { MoreHorizontal, Pencil, Plus, Search, UserX, X } from 'lucide-react'

import { MainLayout } from '~/layouts'
import { Card } from '~/components/ui/card'
import { Button } from '~/components/ui/button'
import { Input, InputWrapper } from '~/components/ui/input'
import { Badge } from '~/components/ui/badge'
import { DataGrid, DataGridContainer } from '~/components/ui/data-grid'
import { dataGridFeatures, type DataGridFeatures } from '~/components/ui/data-grid-features'
import { DataGridTable } from '~/components/ui/data-grid-table'
import { DataGridPagination } from '~/components/ui/data-grid-pagination'
import { DataGridColumnHeader } from '~/components/ui/data-grid-column-header'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu'
import { ConfirmDialog } from '~/components/confirm_dialog'
import { DateTime } from '~/components/date_time'
import { EmptyState } from '~/components/empty_state'
import { PageHeader } from '~/components/page_header'
import { RoleBadge } from '~/components/role_badge'
import { UserAvatar } from '~/components/user_avatar'
import { useAuth } from '~/hooks/use_auth'
import type { PaginatedResponse } from '~/types'

interface UserRole {
  id: number
  name: string
  display_name?: string
}

interface UserRow {
  id: number
  full_name: string
  email: string
  username: string | null
  email_verified_at: string | null
  created_at: string
  roles?: UserRole[]
}

interface UsersPageProps {
  users: PaginatedResponse<UserRow>
  search: string
  sortBy: string
  direction: 'asc' | 'desc'
}

const columnHelper = createColumnHelper<DataGridFeatures, UserRow>()

export default function UsersPage({ users, search, sortBy, direction }: UsersPageProps) {
  const { can } = useAuth()
  const canCreate = can('users.create')
  const canEdit = can('users.read') && can('users.update')
  const canDelete = can('users.delete')

  const [userToDelete, setUserToDelete] = useState<UserRow | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [searchValue, setSearchValue] = useState(search)

  const currentPage = Number(users.meta.current_page)
  const perPage = Number(users.meta.per_page)
  const total = Number(users.meta.total)

  const navigate = (params: {
    page?: number
    perPage?: number
    sortBy?: string
    direction?: string
    search?: string
  }) => {
    router.get(
      '/users',
      {
        page: params.page ?? currentPage,
        per_page: params.perPage ?? perPage,
        sort_by: params.sortBy ?? sortBy,
        order: params.direction ?? direction,
        search: params.search ?? searchValue,
      },
      { preserveState: true, preserveScroll: true, replace: true }
    )
  }

  const sorting: SortingState = [{ id: sortBy, desc: direction === 'desc' }]
  const pagination: PaginationState = { pageIndex: currentPage - 1, pageSize: perPage }

  const handleSortingChange: OnChangeFn<SortingState> = (updater) => {
    const next = typeof updater === 'function' ? updater(sorting) : updater
    const first = next[0]
    if (first) {
      navigate({ sortBy: first.id, direction: first.desc ? 'desc' : 'asc', page: 1 })
    }
  }

  const handlePaginationChange: OnChangeFn<PaginationState> = (updater) => {
    const next = typeof updater === 'function' ? updater(pagination) : updater
    navigate({ page: next.pageIndex + 1, perPage: next.pageSize })
  }

  const columns = useMemo(
    () =>
      // `columns()` keeps each column's TValue intact across the array — v9
      // otherwise widens them to `unknown` and the defs stop matching.
      columnHelper.columns([
        columnHelper.accessor('full_name', {
          id: 'full_name',
          header: ({ column }) => <DataGridColumnHeader column={column} title="Name" />,
          size: 260,
          cell: ({ row }) => (
            <div className="flex items-center gap-3">
              <UserAvatar name={row.original.full_name} />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{row.original.full_name}</p>
                <p className="truncate text-xs text-muted-foreground">{row.original.email}</p>
              </div>
            </div>
          ),
          enableSorting: true,
        }),
        columnHelper.accessor('roles', {
          id: 'roles',
          header: ({ column }) => <DataGridColumnHeader column={column} title="Roles" />,
          cell: ({ row }) => {
            const roles = row.original.roles ?? []
            if (roles.length === 0) {
              return <span className="text-xs text-muted-foreground">—</span>
            }
            return (
              <div className="flex flex-wrap gap-1">
                {roles.map((role) => (
                  <RoleBadge key={role.id} role={role.display_name ?? role.name} />
                ))}
              </div>
            )
          },
          enableSorting: false,
        }),
        columnHelper.accessor('email_verified_at', {
          id: 'email_verified_at',
          header: ({ column }) => <DataGridColumnHeader column={column} title="Email" />,
          cell: ({ row }) =>
            row.original.email_verified_at ? (
              <Badge variant="success" appearance="light" size="sm">
                Verified
              </Badge>
            ) : (
              <Badge variant="warning" appearance="light" size="sm">
                Unverified
              </Badge>
            ),
          enableSorting: false,
        }),
        columnHelper.accessor('created_at', {
          id: 'created_at',
          header: ({ column }) => <DataGridColumnHeader column={column} title="Joined" />,
          cell: ({ row }) => (
            <DateTime
              value={row.original.created_at}
              className="whitespace-nowrap text-muted-foreground"
            />
          ),
          enableSorting: true,
        }),
        columnHelper.display({
          id: 'actions',
          header: '',
          size: 64,
          cell: ({ row }) => (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  mode="icon"
                  aria-label={`Actions for ${row.original.full_name}`}
                >
                  <MoreHorizontal aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {canEdit && (
                  <DropdownMenuItem asChild>
                    <Link href={`/users/${row.original.id}/edit`}>
                      <Pencil aria-hidden />
                      Edit user
                    </Link>
                  </DropdownMenuItem>
                )}
                {canDelete && (
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => setUserToDelete(row.original)}
                  >
                    <UserX aria-hidden />
                    Deactivate user
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          ),
        }),
      ]),
    [canDelete, canEdit]
  )

  const table = useTable({
    features: dataGridFeatures,
    data: users.data,
    columns,
    state: {
      sorting,
      pagination,
      columnVisibility: { actions: canEdit || canDelete },
    },
    onSortingChange: handleSortingChange,
    onPaginationChange: handlePaginationChange,
    manualSorting: true,
    manualPagination: true,
    rowCount: total,
    getRowId: (row) => String(row.id),
  })

  const confirmDelete = () => {
    if (!userToDelete || !canDelete) return
    router.delete(`/users/${userToDelete.id}`, {
      preserveScroll: true,
      onStart: () => setDeleting(true),
      onFinish: () => {
        setDeleting(false)
        setUserToDelete(null)
      },
    })
  }

  const clearSearch = () => {
    setSearchValue('')
    navigate({ search: '', page: 1 })
  }

  return (
    <div className="space-y-6">
      <Head title="Users" />

      <PageHeader
        title="Users"
        description="Everyone who can sign in to the application, in any workspace."
        actions={
          canCreate && (
            <Button asChild>
              <Link href="/users/create">
                <Plus aria-hidden />
                New user
              </Link>
            </Button>
          )
        }
      />

      <Card>
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault()
            navigate({ search: searchValue, page: 1 })
          }}
          className="flex gap-2 border-b p-4"
        >
          <InputWrapper className="max-w-sm">
            <Search aria-hidden />
            <Input
              type="search"
              aria-label="Search users"
              className="[&::-webkit-search-cancel-button]:hidden"
              placeholder="Search by name or email"
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
            />
          </InputWrapper>
          {search && (
            <Button variant="ghost" onClick={clearSearch}>
              <X aria-hidden />
              Clear
            </Button>
          )}
        </form>

        <DataGrid
          table={table}
          recordCount={total}
          tableClassNames={{ base: 'min-w-2xl' }}
          tableLayout={{ rowBorder: true, headerBackground: true }}
          emptyMessage={
            <EmptyState
              icon={Search}
              title={search ? `No users match “${search}”` : 'No users yet'}
              description={
                search ? 'Check the spelling or search for part of the name.' : undefined
              }
              action={
                search && (
                  <Button variant="outline" onClick={clearSearch}>
                    Clear search
                  </Button>
                )
              }
            />
          }
        >
          <DataGridContainer border={false}>
            <DataGridTable />
          </DataGridContainer>
          {total > 0 && (
            <div className="border-t p-4">
              <DataGridPagination />
            </div>
          )}
        </DataGrid>
      </Card>

      <ConfirmDialog
        open={userToDelete !== null}
        onOpenChange={(open) => !open && setUserToDelete(null)}
        title={`Deactivate ${userToDelete?.full_name ?? 'this user'}?`}
        description="They will no longer be able to sign in and will leave this list."
        confirmLabel="Deactivate user"
        onConfirm={confirmDelete}
        processing={deleting}
      />
    </div>
  )
}

UsersPage.layout = (page: ReactNode) => <MainLayout>{page}</MainLayout>
