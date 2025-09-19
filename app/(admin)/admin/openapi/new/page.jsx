"use client"

import React, { useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import OpenApiSpecForm from '@/components/admin/OpenApiSpecForm'
import { CrudProvider, CrudPageShell, useCrudForm, CrudPage } from '@/components/admin/crud'
import { useTenantsQuery, useCreateOpenApiSpecMutation } from '@/hooks/useAdminAPI'
import { useTenant } from '@/components/admin/AdminProvider'

function NewOpenApiContent() {
  const params = useSearchParams()
  const { selectedTenantId, setSelectedTenantId } = useTenant()
  const defaultTenantId = params.get('tenantId') || selectedTenantId || ''

  useEffect(() => {
    if (defaultTenantId) setSelectedTenantId(defaultTenantId)
  }, [defaultTenantId, setSelectedTenantId])

  const tenantsQ = useTenantsQuery()
  const tenants = Array.isArray(tenantsQ.data) ? tenantsQ.data : (tenantsQ.data?.data || [])
  const create = useCreateOpenApiSpecMutation()

  const {
    handleCancel,
    loading,
    getTitle,
    getDescription,
    navigateToList,
    handleCreateSuccess,
    handleError
  } = useCrudForm({
    entity: 'openapi',
    createMutation: create,
    mode: 'create'
  })

  const handleSubmit = async (payload) => {
    try {
      await create.mutateAsync({ tenantId: payload.tenantId, payload })
      handleCreateSuccess(null, `OpenAPI specification "${payload.name}" created successfully`)
      navigateToList()
    } catch (error) {
      handleError(error, 'create')
    }
  }

  return (
    <CrudPageShell
      mode="create"
      title={getTitle('Create OpenAPI Specification')}
      description={getDescription('Add a new OpenAPI specification for your API documentation')}
    >
      <OpenApiSpecForm
        tenants={tenants}
        initial={{ tenantId: defaultTenantId }}
        loading={loading}
        onCancel={handleCancel}
        onSubmit={handleSubmit}
      />
    </CrudPageShell>
  )
}

export default function NewOpenApiPage() {
  return (
    <CrudProvider
      entity="openapi"
      config={{
        entityDisplayName: 'OpenAPI Specification',
        entityDisplayNamePlural: 'OpenAPI Specifications'
      }}
    >
      <Suspense fallback={<CrudPage.Skeleton />}>
        <NewOpenApiContent />
      </Suspense>
    </CrudProvider>
  )
}