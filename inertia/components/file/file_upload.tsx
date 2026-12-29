import { router } from '@inertiajs/react'
import { useCallback, useState } from 'react'
import { useDropzone, type FileRejection } from 'react-dropzone'
import { toast } from 'sonner'
import { CircleAlert, CloudUpload, File as FileIcon, Loader2 } from 'lucide-react'

import { Button } from '~/components/ui/button'
import { Alert, AlertIcon, AlertTitle, AlertContent, AlertDescription } from '~/components/ui/alert'
import { formatFileSize } from '~/lib/format'
import { cn } from '~/lib/utils'
import { useApi } from '~/hooks/use_api'
import type { FileUploadResponse } from '~/types'

const ACCEPTED_FILE_TYPES: Record<string, string[]> = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'application/pdf': ['.pdf'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'text/plain': ['.txt'],
  'text/csv': ['.csv'],
  'application/vnd.ms-excel': ['.xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'audio/mpeg': ['.mp3'],
  'video/mp4': ['.mp4'],
  'application/zip': ['.zip'],
}

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

export function FileUpload() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [rejectionError, setRejectionError] = useState<string | null>(null)
  const { client, loading, error, request, clearError } = useApi()

  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      clearError()

      if (fileRejections.length > 0) {
        const firstError = fileRejections[0]?.errors[0]
        if (firstError?.code === 'file-too-large') {
          setRejectionError(`File is too large. Maximum size is ${formatFileSize(MAX_FILE_SIZE)}.`)
        } else if (firstError?.code === 'file-invalid-type') {
          setRejectionError('Unsupported file type.')
        } else {
          setRejectionError(firstError?.message ?? 'File could not be accepted.')
        }
        return
      }

      const file = acceptedFiles[0]
      if (file) {
        setRejectionError(null)
        setSelectedFile(file)
      }
    },
    [clearError]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_FILE_TYPES,
    maxSize: MAX_FILE_SIZE,
    multiple: false,
    disabled: loading,
  })

  const handleUpload = async () => {
    if (!selectedFile) return

    const result = await request<FileUploadResponse>(() =>
      client.upload('/files/upload', selectedFile)
    )

    if (result) {
      toast.success(`${result.clientName} uploaded.`)
      setSelectedFile(null)
      router.reload({ only: ['files'] })
    }
  }

  const clearSelection = () => {
    setSelectedFile(null)
    setRejectionError(null)
    clearError()
  }

  const problem = rejectionError ?? error?.message

  return (
    <div className="space-y-3">
      <div
        {...getRootProps()}
        className={cn(
          'flex flex-col items-center gap-3 rounded-xl border border-dashed border-input bg-card px-6 py-8 text-center transition-colors',
          loading ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:border-primary',
          isDragActive && 'border-primary bg-primary-soft'
        )}
      >
        <input {...getInputProps({ 'aria-label': 'Choose a file' })} />
        <CloudUpload className="size-6 text-primary" aria-hidden />
        <div>
          <p className="text-sm font-medium">Drop a file here, or click to choose one</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Images, documents, audio, video or zip, up to {formatFileSize(MAX_FILE_SIZE)}
          </p>
        </div>
      </div>

      {selectedFile && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3 ps-4">
          <FileIcon className="size-5 shrink-0 text-muted-foreground" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{selectedFile.name}</p>
            <p className="text-xs text-muted-foreground">{formatFileSize(selectedFile.size)}</p>
          </div>
          <Button variant="ghost" onClick={clearSelection} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleUpload} disabled={loading}>
            {loading && <Loader2 className="animate-spin" aria-hidden />}
            {loading ? 'Uploading…' : 'Upload file'}
          </Button>
        </div>
      )}

      {problem && (
        <Alert variant="destructive" appearance="light">
          <AlertIcon>
            <CircleAlert />
          </AlertIcon>
          <AlertContent>
            <AlertTitle>The file was not uploaded</AlertTitle>
            <AlertDescription>{problem}</AlertDescription>
          </AlertContent>
        </Alert>
      )}
    </div>
  )
}

export default FileUpload
