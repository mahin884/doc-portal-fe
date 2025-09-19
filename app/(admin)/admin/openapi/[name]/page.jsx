"use client"

import React, { useMemo, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import OpenApiSpecForm from '@/components/admin/OpenApiSpecForm'
import { CrudProvider, CrudPage, CrudPageShell, useCrudForm } from '@/components/admin/crud'
import { useTenantsQuery, useOpenApiSpecQuery, useUpdateOpenApiSpecMutation } from '@/hooks/useAdminAPI'
import { useTenant } from '@/components/admin/AdminProvider'

function EditOpenApiContent({ params }) {
  const name = useMemo(() => params?.name, [params])
  const search = useSearchParams()
  const { selectedTenantId, setSelectedTenantId } = useTenant()
  const tenantId = search.get('tenantId') || selectedTenantId || ''
  const version = search.get('version') || undefined

  useEffect(() => {
    if (tenantId) setSelectedTenantId(tenantId)
  }, [tenantId, setSelectedTenantId])

  const tenantsQ = useTenantsQuery()
  const tenants = Array.isArray(tenantsQ.data) ? tenantsQ.data : (tenantsQ.data?.data || [])
  const specQ = useOpenApiSpecQuery(tenantId, name, version)
  const update = useUpdateOpenApiSpecMutation()

  const initial = useMemo(() => {
    const d = specQ.data?.data || specQ.data || {}
    return {
      tenantId,
      name: d.name || name,
      version: d.version || version || 'v1',
      format: d.format || 'json',
      spec: d.spec
    }
  }, [specQ.data, tenantId, name, version])

  const {
    handleCancel,
    loading,
    getTitle,
    getDescription,
    navigateToList,
    handleUpdateSuccess,
    handleError
  } = useCrudForm({
    entity: 'openapi',
    updateMutation: update,
    mode: 'edit',
    entityData: initial
  })

  const handleSubmit = async (payload) => {
    try {
      await update.mutateAsync({ tenantId: payload.tenantId, name, payload })
      handleUpdateSuccess(null, `OpenAPI specification "${payload.name}" updated successfully`)
      navigateToList()
    } catch (error) {
      handleError(error, 'update')
    }
  }

  if (specQ.isLoading) {
    return <CrudPage.Skeleton />
  }

  if (specQ.isError) {
    return (
      <CrudPage.Root>
        <div className="text-center space-y-4">
          <p className="text-destructive text-lg">Failed to load OpenAPI specification</p>
          <p className="text-muted-foreground">The specification could not be found or an error occurred while loading.</p>
        </div>
      </CrudPage.Root>
    )
  }

  return (
    <CrudPageShell
      mode="edit"
      title={getTitle('Create OpenAPI Specification', 'Edit OpenAPI Specification')}
      description={getDescription(
        'Add a new OpenAPI specification for your API documentation',
        initial?.name ? `Editing "${initial.name}" specification` : 'Update OpenAPI specification details and content'
      )}
      loading={specQ.isLoading}
    >
      <OpenApiSpecForm
        tenants={tenants}
        initial={initial}
        loading={loading}
        onCancel={handleCancel}
        onSubmit={handleSubmit}
      />
    </CrudPageShell>
  )
}

export default function EditOpenApiPage({ params }) {
  return (
    <CrudProvider
      entity="openapi"
      config={{
        entityDisplayName: 'OpenAPI Specification',
        entityDisplayNamePlural: 'OpenAPI Specifications'
      }}
    >
      <Suspense fallback={<CrudPage.Skeleton />}>
        <EditOpenApiContent params={params} />
      </Suspense>
    </CrudProvider>
  )
}