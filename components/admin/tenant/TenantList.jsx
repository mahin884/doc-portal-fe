'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Building2, Edit, Trash2, Eye, Globe, Calendar, MoreHorizontal } from 'lucide-react'
import DataTable from '../common/DataTable'
import FilterBar from '../common/FilterBar'
import StatusBadge from '../common/StatusBadge'
import { useAdmin } from '../AdminProvider'
import { formatDistanceToNow } from 'date-fns'

const TenantList = ({ tenants = [], onEdit, onDelete, onView, loading = false }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [deleteDialog, setDeleteDialog] = useState({ open: false, tenant: null })
  const { showSuccess, showError } = useAdmin()

  const filteredTenants = tenants.filter(tenant => {
    const matchesSearch =
      tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tenant.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tenant.domain?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === 'all' || tenant.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handleDelete = (tenant) => {
    setDeleteDialog({ open: true, tenant })
  }

  const confirmDelete = async () => {
    if (deleteDialog.tenant && onDelete) {
      try {
        await onDelete(deleteDialog.tenant._id)
        showSuccess(`Tenant "${deleteDialog.tenant.name}" deleted successfully`)
      } catch (error) {
        showError('Failed to delete tenant', error)
      }
    }
    setDeleteDialog({ open: false, tenant: null })
  }

  const formatDate = (date) => {
    try {
      return formatDistanceToNow(new Date(date), { addSuffix: true })
    } catch {
      return 'Unknown'
    }
  }


  // Filter options
  const statusOptions = [
    { value: 'active', label: 'Active', count: tenants.filter(t => t.status === 'active').length },
    { value: 'suspended', label: 'Suspended', count: tenants.filter(t => t.status === 'suspended').length },
    { value: 'deleted', label: 'Deleted', count: tenants.filter(t => t.status === 'deleted').length }
  ]

  const filters = [
    {
      key: 'status',
      label: 'Status',
      value: statusFilter,
      onChange: setStatusFilter,
      defaultValue: 'all',
      defaultLabel: 'All Statuses',
      options: statusOptions,
      icon: Building2
    }
  ]

  // Table columns
  const columns = [
    {
      key: 'tenant',
      header: 'Tenant',
      className: 'w-[300px]',
      render: (tenant) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={tenant.logo} alt={tenant.name} />
            <AvatarFallback>
              <Building2 className="h-4 w-4" />
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="font-medium text-foreground truncate">
              {tenant.name}
            </div>
            <div className="text-sm text-muted-foreground truncate">
              {tenant.slug}
            </div>
            {tenant.description && (
              <div className="text-xs text-muted-foreground truncate mt-1">
                {tenant.description}
              </div>
            )}
          </div>
        </div>
      )
    },
    {
      key: 'domain',
      header: 'Domain',
      render: (tenant) => (
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm">
            {tenant.domain || (
              <span className="text-muted-foreground italic">No domain</span>
            )}
          </span>
        </div>
      )
    },
    {
      key: 'status',
      header: 'Status',
      render: (tenant) => <StatusBadge status={tenant.status} />
    },
    {
      key: 'created',
      header: 'Created',
      render: (tenant) => (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          {formatDate(tenant.createdAt)}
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
      disabled: (tenant) => !onView
    },
    {
      label: 'Edit',
      icon: Edit,
      onClick: onEdit,
      disabled: (tenant) => !onEdit
    },
    {
      separator: true
    },
    {
      label: 'Delete',
      icon: Trash2,
      onClick: handleDelete,
      variant: 'destructive',
      disabled: (tenant) => !onDelete || tenant.status === 'deleted'
    }
  ]

  return (
    <>
      <div className="space-y-4">
        <FilterBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search tenants by name, slug, or domain..."
          filters={filters}
        />

        <DataTable
          title="Tenant Management"
          data={filteredTenants}
          columns={columns}
          actions={actions}
          loading={loading}
          emptyMessage="No tenants found. Create your first tenant to get started."
        />
      </div>

      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => !open && setDeleteDialog({ open: false, tenant: null })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Tenant</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>"{deleteDialog.tenant?.name}"</strong>?
              This action will permanently remove the tenant and all associated data including:
              <ul className="list-disc list-inside mt-2 text-sm">
                <li>All documents and content</li>
                <li>OpenAPI specifications</li>
                <li>Settings and configurations</li>
                <li>User access permissions</li>
              </ul>
              <div className="mt-3 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                <p className="text-sm text-destructive font-medium">
                  This action cannot be undone.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteDialog({ open: false, tenant: null })}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Tenant
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

export default TenantList