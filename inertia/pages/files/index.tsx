import { Head, Link, router } from '@inertiajs/react'
import {
  File as FileIcon,
  FileArchive,
  FileAudio,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  FolderOpen,
  type LucideIcon,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { ConfirmDialog } from '~/components/confirm_dialog'
import { DateTime } from '~/components/date_time'
import { EmptyState } from '~/components/empty_state'
import { FileUpload } from '~/components/file'
import { PageHeader } from '~/components/page_header'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { useAuth } from '~/hooks/use_auth'
import { MainLayout } from '~/layouts'
import { formatFileSize, pluralize } from '~/lib/format'

interface FileRow {
  id: number
  client_name: string
  file_name: string
  file_size: number
  file_type: string
  file_category: string
  url: string
  owner: {
    id: number
    full_name: string
  } | null
  created_at: string | null
}

interface FilesPageProps {
  files: {
    meta: {
      total: number
      perPage: number
      currentPage: number
      lastPage: number
      firstPage: number
      nextPageUrl: string | null
      previousPageUrl: string | null
    }
    data: FileRow[]
  }
}

const TYPE_ICONS: [RegExp, LucideIcon][] = [
  [/^image\//, FileImage],
  [/^video\//, FileVideo],
  [/^audio\//, FileAudio],
  [/zip|compressed/, FileArchive],
  [/csv|excel|spreadsheet/, FileSpreadsheet],
  [/pdf|word|text/, FileText],
]

function iconFor(type: string): LucideIcon {
  return TYPE_ICONS.find(([pattern]) => pattern.test(type))?.[1] ?? FileIcon
}

function FileItem({ file, onDelete }: { file: FileRow; onDelete?: () => void }) {
  const Icon = iconFor(file.file_type)

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1 basis-52">
        <p className="truncate text-sm font-medium">{file.client_name}</p>
        <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
          <span>{formatFileSize(file.file_size)}</span>
          <span>Uploaded by {file.owner?.full_name ?? 'Deleted user'}</span>
          <DateTime value={file.created_at} withTime />
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button variant="outline" size="sm" asChild>
          <a href={file.url} target="_blank" rel="noopener noreferrer">
            Open
          </a>
        </Button>
        {onDelete && (
          <Button variant="destructive" appearance="ghost" size="sm" onClick={onDelete}>
            Delete
          </Button>
        )}
      </div>
    </li>
  )
}

function Pagination({ meta }: { meta: FilesPageProps['files']['meta'] }) {
  if (meta.lastPage <= 1) return null

  return (
    <nav aria-label="Pages" className="flex items-center justify-between border-t px-5 py-4">
      <p className="text-sm text-muted-foreground">
        Page {meta.currentPage} of {meta.lastPage}
      </p>
      <div className="flex gap-2">
        {meta.currentPage > meta.firstPage && (
          <Button variant="outline" size="sm" asChild>
            <Link href={`/files?page=${meta.currentPage - 1}`} preserveScroll>
              Previous
            </Link>
          </Button>
        )}
        {meta.currentPage < meta.lastPage && (
          <Button variant="outline" size="sm" asChild>
            <Link href={`/files?page=${meta.currentPage + 1}`} preserveScroll>
              Next
            </Link>
          </Button>
        )}
      </div>
    </nav>
  )
}

export default function FilesPage({ files }: FilesPageProps) {
  const { user, activeTenant, can } = useAuth()
  const canUpload = can('files.create')
  const [fileToDelete, setFileToDelete] = useState<FileRow | null>(null)
  const [deleting, setDeleting] = useState(false)

  const canDelete = (file: FileRow) =>
    can('files.delete') || (can('files.delete.own') && file.owner?.id === user?.id)

  const confirmDelete = () => {
    if (!fileToDelete) return
    router.delete(`/files/${fileToDelete.id}`, {
      preserveScroll: true,
      onStart: () => setDeleting(true),
      onFinish: () => {
        setDeleting(false)
        setFileToDelete(null)
      },
    })
  }

  return (
    <div className="space-y-6">
      <Head title="Files" />

      <PageHeader
        title="Files"
        description={`Shared with everyone in ${activeTenant?.name ?? 'the active workspace'}.`}
      />

      {canUpload && <FileUpload />}

      <Card>
        <CardHeader>
          <CardTitle>{pluralize(files.meta.total, 'file')}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {files.data.length === 0 ? (
            <EmptyState
              icon={FolderOpen}
              title="No files yet"
              description={
                canUpload
                  ? 'Drop the first one above. Only this workspace will see it.'
                  : 'Files shared with this workspace will show up here.'
              }
            />
          ) : (
            <ul className="divide-y">
              {files.data.map((file) => (
                <FileItem
                  key={file.id}
                  file={file}
                  onDelete={canDelete(file) ? () => setFileToDelete(file) : undefined}
                />
              ))}
            </ul>
          )}
          <Pagination meta={files.meta} />
        </CardContent>
      </Card>

      <ConfirmDialog
        open={fileToDelete !== null}
        onOpenChange={(open) => !open && setFileToDelete(null)}
        title="Delete this file?"
        description={
          <>
            <strong className="font-medium text-foreground">{fileToDelete?.client_name}</strong>{' '}
            will be removed from the workspace for everyone. This cannot be undone.
          </>
        }
        confirmLabel="Delete file"
        onConfirm={confirmDelete}
        processing={deleting}
      />
    </div>
  )
}

FilesPage.layout = (page: ReactNode) => <MainLayout>{page}</MainLayout>
