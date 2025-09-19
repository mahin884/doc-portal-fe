'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Code, Edit, Trash2, Eye, Calendar, FileText, Tag } from 'lucide-react'
import DataTable from './common/DataTable'
import FilterBar from './common/FilterBar'
import { useAdmin } from './AdminProvider'
import { formatDistanceToNow } from 'date-fns'

export default function OpenApiSpecList({ specs = [], onEdit, onDelete, loading }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [formatFilter, setFormatFilter] = useState('all')
  const [deleteDialog, setDeleteDialog] = useState({ open: false, spec: null })
  const { showSuccess, showError } = useAdmin()

  // Filter specs based on search and format
  const filteredSpecs = specs.filter(spec => {
    const matchesSearch =
      spec.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      spec.version?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      spec.description?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesFormat = formatFilter === 'all' || spec.format === formatFilter

    return matchesSearch && matchesFormat
  })

  const handleDelete = (spec) => {
    setDeleteDialog({ open: true, spec })
  }

  const confirmDelete = async () => {
    if (deleteDialog.spec && onDelete) {
      try {
        await onDelete(deleteDialog.spec)
        showSuccess(`OpenAPI spec "${deleteDialog.spec.name}" deleted successfully`)
      } catch (error) {
        showError('Failed to delete OpenAPI specification', error)
      }
    }
    setDeleteDialog({ open: false, spec: null })
  }

  const formatDate = (date) => {
    try {
      return formatDistanceToNow(new Date(date), { addSuffix: true })
    } catch {
      return 'Unknown'
    }
  }

  // Filter options
  const formatOptions = [
    { value: 'yaml', label: 'YAML', count: specs.filter(s => s.format === 'yaml').length },
    { value: 'json', label: 'JSON', count: specs.filter(s => s.format === 'json').length }
  ]

  const filters = [
    {
      key: 'format',
      label: 'Format',
      value: formatFilter,
      onChange: setFormatFilter,
      defaultValue: 'all',
      defaultLabel: 'All Formats',
      options: formatOptions,
      icon: FileText
    }
  ]

  // Table columns
  const columns = [
    {
      key: 'spec',
      header: 'OpenAPI Specification',
      className: 'w-[300px]',
      render: (spec) => (
        <div className="flex items-center gap-3">
          <Code className="h-5 w-5 text-muted-foreground flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="font-medium text-foreground truncate">
              {spec.name}
            </div>
            <div className="text-sm text-muted-foreground">
              Version {spec.version || '1.0.0'}
            </div>
            {spec.description && (
              <div className="text-xs text-muted-foreground mt-1 truncate">
                {spec.description}
              </div>
            )}
          </div>
        </div>
      )
    },
    {
      key: 'format',
      header: 'Format',
      render: (spec) => (
        <Badge
          variant={spec.format === 'yaml' ? 'default' : 'secondary'}
          className="uppercase"
        >
          <FileText className="h-3 w-3 mr-1" />
          {spec.format || 'YAML'}
        </Badge>
      )
    },
    {
      key: 'endpoints',
      header: 'Endpoints',
      render: (spec) => (
        <div className="flex items-center gap-2 text-sm">
          <Tag className="h-4 w-4 text-muted-foreground" />
          <span>{spec.endpoints || spec.pathCount || 'N/A'} paths</span>
        </div>
      )
    },
    {
      key: 'updated',
      header: 'Last Updated',
      render: (spec) => (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          {formatDate(spec.updatedAt || spec.updated_at || spec.createdAt)}
        </div>
      )
    }
  ]

  // Table actions
  const actions = [
    {
      label: 'View',
      icon: Eye,
      onClick: (spec) => {
        // Could implement a view modal or navigate to a view page
        onEdit?.(spec)
      },
      disabled: (spec) => !onEdit
    },
    {
      label: 'Edit',
      icon: Edit,
      onClick: onEdit,
      disabled: (spec) => !onEdit
    },
    {
      separator: true
    },
    {
      label: 'Delete',
      icon: Trash2,
      onClick: handleDelete,
      variant: 'destructive',
      disabled: (spec) => !onDelete
    }
  ]

  return (
    <>
      <div className="space-y-4">
        <FilterBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search by name, version, or description..."
          filters={filters}
        />

        <DataTable
          title="OpenAPI Specifications"
          data={filteredSpecs}
          columns={columns}
          actions={actions}
          loading={loading}
          emptyMessage="No OpenAPI specifications found. Create your first spec to get started."
        />
      </div>

      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => !open && setDeleteDialog({ open: false, spec: null })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete OpenAPI Specification</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>"{deleteDialog.spec?.name}"</strong> (version {deleteDialog.spec?.version || '1.0.0'})?
              <div className="mt-3 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                <p className="text-sm text-destructive font-medium">
                  This action cannot be undone. The OpenAPI specification will be permanently removed.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteDialog({ open: false, spec: null })}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Specification
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}


