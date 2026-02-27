'use client'

import React, { useRef, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  FiUpload,
  FiFile,
  FiDatabase,
  FiCheck,
  FiX,
  FiLoader,
} from 'react-icons/fi'

interface UploadedFileData {
  name: string
  size: number
  data: string[][]
  columns: string[]
  assetIds: string[]
}

interface DashboardTabProps {
  uploadedFile: UploadedFileData | null
  setUploadedFile: (file: UploadedFileData | null) => void
  onAnalyze: () => void
  analysisLoading: boolean
  analysisComplete: boolean
  uploadError: string | null
  setUploadError: (err: string | null) => void
  uploadLoading: boolean
  setUploadLoading: (v: boolean) => void
  handleFileUpload: (file: File) => Promise<void>
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function detectDataType(values: string[]): string {
  const sample = values.filter(v => v !== '' && v !== null && v !== undefined).slice(0, 20)
  if (sample.length === 0) return 'empty'
  const allNumbers = sample.every(v => !isNaN(Number(v)) && v.trim() !== '')
  if (allNumbers) return 'number'
  const datePattern = /^\d{4}[-/]\d{1,2}[-/]\d{1,2}/
  const allDates = sample.every(v => datePattern.test(v))
  if (allDates) return 'date'
  const boolValues = ['true', 'false', 'yes', 'no', '1', '0']
  const allBool = sample.every(v => boolValues.includes(v.toLowerCase()))
  if (allBool) return 'boolean'
  return 'string'
}

export default function DashboardTab({
  uploadedFile,
  setUploadedFile,
  onAnalyze,
  analysisLoading,
  analysisComplete,
  uploadError,
  setUploadError,
  uploadLoading,
  setUploadLoading,
  handleFileUpload,
}: DashboardTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.stopPropagation()
      const files = e.dataTransfer.files
      if (files.length > 0) {
        const file = files[0]
        if (
          file.name.endsWith('.csv') ||
          file.name.endsWith('.xlsx') ||
          file.name.endsWith('.xls')
        ) {
          handleFileUpload(file)
        } else {
          setUploadError('Please upload a CSV or Excel file (.csv, .xlsx, .xls)')
        }
      }
    },
    [handleFileUpload, setUploadError]
  )

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files
      if (files && files.length > 0) {
        handleFileUpload(files[0])
      }
    },
    [handleFileUpload]
  )

  const previewRows = uploadedFile?.data?.slice(0, 10) ?? []
  const columns = uploadedFile?.columns ?? []

  return (
    <div className="space-y-4">
      {/* File Upload Dropzone */}
      <Card className="border rounded-sm shadow-none">
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-sm font-semibold tracking-tight flex items-center gap-2">
            <FiUpload className="w-4 h-4" style={{ color: 'hsl(220, 75%, 50%)' }} />
            Data Upload
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed rounded-sm p-8 text-center cursor-pointer transition-colors hover:border-[hsl(220,75%,50%)] hover:bg-[hsl(220,15%,95%)]"
            style={{ borderColor: 'hsl(220, 15%, 88%)' }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              className="hidden"
              onChange={handleFileSelect}
            />
            {uploadLoading ? (
              <div className="flex flex-col items-center gap-2">
                <FiLoader className="w-8 h-8 animate-spin" style={{ color: 'hsl(220, 75%, 50%)' }} />
                <p className="text-sm font-medium text-foreground">Uploading file...</p>
              </div>
            ) : uploadedFile ? (
              <div className="flex flex-col items-center gap-2">
                <FiCheck className="w-8 h-8" style={{ color: 'hsl(160, 65%, 40%)' }} />
                <p className="text-sm font-medium text-foreground">
                  {uploadedFile.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  Click or drag to replace file
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <FiUpload className="w-8 h-8 text-muted-foreground" />
                <p className="text-sm font-medium text-foreground">
                  Drag & drop or click to upload
                </p>
                <p className="text-xs text-muted-foreground">
                  Accepts CSV, XLSX, XLS files
                </p>
              </div>
            )}
          </div>

          {uploadError && (
            <div className="mt-3 flex items-center gap-2 p-2 rounded-sm text-sm" style={{ background: 'hsl(0, 70%, 97%)', color: 'hsl(0, 70%, 50%)' }}>
              <FiX className="w-4 h-4 flex-shrink-0" />
              {uploadError}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dataset Summary Bar */}
      {uploadedFile && (
        <Card className="border rounded-sm shadow-none">
          <CardContent className="p-4">
            <div className="flex items-center gap-3 flex-wrap">
              <Badge variant="outline" className="rounded-sm text-xs font-medium gap-1 py-1">
                <FiFile className="w-3 h-3" />
                {uploadedFile.name}
              </Badge>
              <Badge variant="secondary" className="rounded-sm text-xs font-medium gap-1 py-1">
                <FiDatabase className="w-3 h-3" />
                {(uploadedFile.data?.length ?? 0).toLocaleString()} rows
              </Badge>
              <Badge variant="secondary" className="rounded-sm text-xs font-medium gap-1 py-1">
                {columns.length} columns
              </Badge>
              <Badge variant="secondary" className="rounded-sm text-xs font-medium gap-1 py-1">
                {formatFileSize(uploadedFile.size)}
              </Badge>

              <div className="ml-auto">
                <Button
                  onClick={onAnalyze}
                  disabled={analysisLoading || analysisComplete}
                  size="sm"
                  className="rounded-sm text-xs font-medium h-8"
                  style={{ background: 'hsl(220, 75%, 50%)' }}
                >
                  {analysisLoading ? (
                    <>
                      <FiLoader className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      Analyzing...
                    </>
                  ) : analysisComplete ? (
                    <>
                      <FiCheck className="w-3.5 h-3.5 mr-1.5" />
                      Analysis Complete
                    </>
                  ) : (
                    <>
                      <FiDatabase className="w-3.5 h-3.5 mr-1.5" />
                      Analyze Data
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Data Preview Table */}
      {uploadedFile && columns.length > 0 && (
        <Card className="border rounded-sm shadow-none">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-semibold tracking-tight">
              Data Preview (first {Math.min(previewRows.length, 10)} rows)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <ScrollArea className="w-full">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs font-semibold w-10 text-center" style={{ color: 'hsl(220, 12%, 50%)' }}>#</TableHead>
                      {columns.map((col, i) => (
                        <TableHead key={i} className="text-xs font-semibold whitespace-nowrap" style={{ color: 'hsl(220, 12%, 50%)' }}>
                          <div className="flex flex-col gap-0.5">
                            <span>{col}</span>
                            <Badge variant="outline" className="rounded-sm text-[10px] font-normal w-fit px-1 py-0">
                              {detectDataType(
                                (uploadedFile.data ?? []).map(row => row?.[i] ?? '')
                              )}
                            </Badge>
                          </div>
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {previewRows.map((row, rowIdx) => (
                      <TableRow key={rowIdx}>
                        <TableCell className="text-xs text-center text-muted-foreground font-mono">{rowIdx + 1}</TableCell>
                        {columns.map((_, colIdx) => (
                          <TableCell key={colIdx} className="text-xs whitespace-nowrap max-w-[200px] truncate">
                            {row?.[colIdx] ?? ''}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!uploadedFile && !uploadLoading && (
        <Card className="border rounded-sm shadow-none">
          <CardContent className="p-8 text-center">
            <FiDatabase className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground mb-1">No dataset loaded</p>
            <p className="text-xs text-muted-foreground">
              Upload a CSV or Excel file to get started with data analysis
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
