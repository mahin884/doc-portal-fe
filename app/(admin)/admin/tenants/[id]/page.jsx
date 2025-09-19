"use client"

import { useMemo, Suspense } from 'react'
import { useParams } from 'next/navigation'
import TenantForm from '@/components/admin/tenant/form/TenantForm'
import { CrudProvider, CrudPage, CrudPageShell, useCrudForm } from '@/components/admin/crud'
import { useTenantQuery, useUpdateTenantMutation } from '@/hooks/useAdminAPI'

function EditTenantContent() {
  const params = useParams()
  const id = useMemo(() => params?.id, [params])

  const tenantQuery = useTenantQuery(id)
  const updateTenant = useUpdateTenantMutation()

  const tenant = useMemo(() => {
    const data = tenantQuery.data
    if (!data) return null
    if (Array.isArray(data)) return data[0]
    return data?.data || data?.tenant || data
  }, [tenantQuery.data])

  const {
    handleCancel,
    loading,
    getTitle,
    getDescription,
    navigateToList,
    handleUpdateSuccess,
    handleError
  } = useCrudForm({
    entity: 'tenant',
    updateMutation: updateTenant,
    mode: 'edit',
    entityData: tenant,
    additionalData: { id },
    customSuccessMessage: {
      update: (data) => `Tenant updated successfully`
    }
  })

  const handleSubmit = async (payload) => {
    try {
      await updateTenant.mutateAsync({ id, data: payload })
      handleUpdateSuccess(null, 'Tenant updated successfully')
      // navigateToList()
    } catch (error) {
      handleError(error, 'update')
    }
  }

  if (tenantQuery.isLoading) {
    return <CrudPage.Skeleton />
  }

  if (tenantQuery.isError) {
    return (
      <CrudPage.Root className="container max-w-4xl mx-auto py-6">
        <div className="text-center space-y-4">
          <p className="text-destructive text-lg">Failed to load tenant data</p>
          <p className="text-muted-foreground">The tenant could not be found or an error occurred while loading.</p>
        </div>
      </CrudPage.Root>
    )
  }

  return (
    <CrudPageShell
      mode="edit"
      title={getTitle('Create Tenant', 'Edit Tenant')}
      description={getDescription(
        'Create a new tenant for your documentation portal',
        tenant?.name ? `Editing "${tenant.name}"` : 'Update tenant settings and configuration'
      )}
      loading={tenantQuery.isLoading}
      className="container max-w-4xl mx-auto py-6"
    >
      <TenantForm
        tenant={tenant}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        loading={loading}
      />
    </CrudPageShell>
  )
}

export default function EditTenantPage() {
  return (
    <CrudProvider
      entity="tenants"
      config={{
        entityDisplayName: 'Tenant',
        entityDisplayNamePlural: 'Tenants'
      }}
    >
      <Suspense fallback={<CrudPage.Skeleton />}>
        <EditTenantContent />
      </Suspense>
    </CrudProvider>
  )
}