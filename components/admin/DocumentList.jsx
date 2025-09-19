'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { FileText, Edit, Trash2, Eye, Copy, Calendar, Tag, Building2, Globe, Lock, Users } from 'lucide-react'
import DataTable from './common/DataTable'
import FilterBar from './common/FilterBar'
import StatusBadge, { MultiStatusBadge } from './common/StatusBadge'
import { useAdmin } from './AdminProvider'
import { formatDistanceToNow } from 'date-fns'

const DocumentList = ({ documents = [], tenants = [], onEdit, onDelete, onView, onDuplicate, loading = false }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [tenantFilter, setTenantFilter] = useState('all')
  const [visibilityFilter, setVisibilityFilter] = useState('all')
  const [localeFilter, setLocaleFilter] = useState('all')
  const [deleteDialog, setDeleteDialog] = useState({ open: false, document: null })
  const { showSuccess, showError } = useAdmin()

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch =
      doc.slug?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.summary?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter
    const matchesTenant = tenantFilter === 'all' || doc.tenantId === tenantFilter
    const matchesVisibility = visibilityFilter === 'all' || doc.visibility === visibilityFilter
    const matchesLocale = localeFilter === 'all' || doc.locale === localeFilter

    return matchesSearch && matchesStatus && matchesTenant && matchesVisibility && matchesLocale
  })

  const handleDelete = (document) => {
    setDeleteDialog({ open: true, document })
  }

  const confirmDelete = async () => {
    if (deleteDialog.document && onDelete) {
      const translation = deleteDialog.document.translations?.[0]
      try {
        await onDelete({
          tenantId: deleteDialog.document.tenantId,
          locale: translation?.locale || 'en',
          slug: deleteDialog.document.slug
        })
        const title = getDocumentTitle(deleteDialog.document)
        showSuccess(`Document "${title}" deleted successfully`)
      } catch (error) {
        showError('Failed to delete document', error)
      }
    }
    setDeleteDialog({ open: false, document: null })
  }

  const formatDate = (date) => {
    try {
      return formatDistanceToNow(new Date(date), { addSuffix: true })
    } catch {
      return 'Unknown'
    }
  }

  const getDocumentTitle = (doc) => {
    if (!doc) return 'Untitled'
    // Handle the case where doc has direct title property (based on your data structure)
    if (doc.title) return doc.title
    // Handle legacy translation structure if it exists
    const primaryTranslation = doc.translations?.find(t => t.locale === 'en') || doc.translations?.[0]
    return primaryTranslation?.title || 'Untitled'
  }

  const getTenantName = (tenantId) => {
    const tenant = tenants.find(t => t._id === tenantId)
    return tenant ? tenant.name : 'Unknown'
  }

  const getAvailableLocales = () => {
    const locales = new Set()
    documents.forEach(doc => {
      if (doc.locale) locales.add(doc.locale)
    })
    return Array.from(locales).sort()
  }

  // Filter options
  const statusOptions = [
    { value: 'draft', label: 'Draft', count: documents.filter(d => d.status === 'draft').length },
    { value: 'published', label: 'Published', count: documents.filter(d => d.status === 'published').length },
    { value: 'archived', label: 'Archived', count: documents.filter(d => d.status === 'archived').length }
  ]

  const visibilityOptions = [
    { value: 'public', label: 'Public', count: documents.filter(d => d.visibility === 'public').length },
    { value: 'private', label: 'Private', count: documents.filter(d => d.visibility === 'private').length },
    { value: 'internal', label: 'Internal', count: documents.filter(d => d.visibility === 'internal').length }
  ]

  const tenantOptions = tenants.map(tenant => ({
    value: tenant._id,
    label: tenant.name,
    count: documents.filter(d => d.tenantId === tenant._id).length
  }))

  const localeOptions = getAvailableLocales().map(locale => ({
    value: locale,
    label: locale.toUpperCase(),
    count: documents.filter(d => d.locale === locale).length
  }))

  const filters = [
    {
      key: 'status',
      label: 'Status',
      value: statusFilter,
      onChange: setStatusFilter,
      defaultValue: 'all',
      defaultLabel: 'All Statuses',
      options: statusOptions,
      icon: FileText
    },
    {
      key: 'tenant',
      label: 'Tenant',
      value: tenantFilter,
      onChange: setTenantFilter,
      defaultValue: 'all',
      defaultLabel: 'All Tenants',
      options: tenantOptions,
      icon: Building2
    },
    {
      key: 'visibility',
      label: 'Visibility',
      value: visibilityFilter,
      onChange: setVisibilityFilter,
      defaultValue: 'all',
      defaultLabel: 'All Visibility',
      options: visibilityOptions,
      icon: Globe
    },
    {
      key: 'locale',
      label: 'Locale',
      value: localeFilter,
      onChange: setLocaleFilter,
      defaultValue: 'all',
      defaultLabel: 'All Locales',
      options: localeOptions,
      icon: Users
    }
  ]

  // Table columns
  const columns = [
    {
      key: 'document',
      header: 'Document',
      className: 'w-[350px]',
      render: (doc) => {
        const title = getDocumentTitle(doc)
        return (
          <div className="space-y-2">
            <div className="flex items-start gap-3">
              <FileText className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="font-medium text-foreground truncate">
                  {title}
                </div>
                <div className="text-sm text-muted-foreground truncate">
                  /{doc.slug}
                </div>
                {doc.summary && (
                  <div className="text-xs text-muted-foreground truncate mt-1">
                    {doc.summary}
                  </div>
                )}
              </div>
            </div>
            {doc.category && (
              <Badge variant="outline" className="text-xs">
                {doc.category}
              </Badge>
            )}
            {doc.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {doc.tags.slice(0, 3).map(tag => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    <Tag className="h-3 w-3 mr-1" />
                    {tag}
                  </Badge>
                ))}
                {doc.tags.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{doc.tags.length - 3} more
                  </Badge>
                )}
              </div>
            )}
          </div>
        )
      }
    },
    {
      key: 'tenant',
      header: 'Tenant',
      render: (doc) => (
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm">{getTenantName(doc.tenantId)}</span>
        </div>
      )
    },
    {
      key: 'status',
      header: 'Status',
      render: (doc) => (
        <div className="space-y-1">
          <StatusBadge status={doc.status} />
          {doc.deprecated && (
            <Badge variant="destructive" size="xs">
              Deprecated
            </Badge>
          )}
        </div>
      )
    },
    {
      key: 'visibility',
      header: 'Visibility',
      render: (doc) => <StatusBadge status={doc.visibility} type="visibility" />
    },
    {
      key: 'language',
      header: 'Language',
      render: (doc) => (
        <Badge variant="outline" className="text-xs">
          {doc.locale?.toUpperCase() || 'EN'}
        </Badge>
      )
    },
    {
      key: 'updated',
      header: 'Updated',
      render: (doc) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            {formatDate(doc.updatedAt)}
          </div>
          <div className="text-xs text-muted-foreground">
            Order: {doc.order || 0}
          </div>
        </div>
      )
    }
  ]

  // Table actions
  const actions = [
    {
      label: 'View',
      icon: Eye,
      onClick: onView,
      disabled: (doc) => !onView
    },
    {
      label: 'Edit',
      icon: Edit,
      onClick: onEdit,
      disabled: (doc) => !onEdit
    },
    {
      label: 'Clone',
      icon: Copy,
      onClick: onDuplicate,
      disabled: (doc) => !onDuplicate
    },
    {
      separator: true
    },
    {
      label: 'Delete',
      icon: Trash2,
      onClick: handleDelete,
      variant: 'destructive',
      disabled: (doc) => !onDelete
    }
  ]

  return (
    <>
      <div className="space-y-4">
        <FilterBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search documents by title, slug, category, or tags..."
          filters={filters}
        />

        <DataTable
          title="Document Management"
          data={filteredDocuments}
          columns={columns}
          actions={actions}
          loading={loading}
          emptyMessage="No documents found. Create your first document to get started."
        />
      </div>

      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => !open && setDeleteDialog({ open: false, document: null })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Document</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>"{getDocumentTitle(deleteDialog.document)}"</strong>?
              <div className="mt-2 text-sm">
                Slug: <code className="bg-muted px-1 py-0.5 rounded text-xs">{deleteDialog.document?.slug}</code>
              </div>
              <div className="mt-3 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                <p className="text-sm text-destructive font-medium">
                  This action cannot be undone. The document and all its translations will be permanently removed.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteDialog({ open: false, document: null })}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Document
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

export default DocumentList