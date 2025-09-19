"use client"

import { Suspense } from 'react'
import TenantForm from '@/components/admin/tenant/form/TenantForm'
import { CrudProvider, CrudPage, useCrudForm } from '@/components/admin/crud'
import { useCreateTenantMutation } from '@/hooks/useAdminAPI'

function NewTenantContent() {
  const createTenant = useCreateTenantMutation()

  const {
    handleSubmit,
    handleCancel,
    loading,
    getTitle,
    getDescription
  } = useCrudForm({
    entity: 'tenant',
    createMutation: createTenant,
    mode: 'create',
    customSuccessMessage: {
      create: (data) => `Tenant "${data.name}" created successfully`
    }
  })

  return (
    <CrudPage.Root>
      <CrudPage.Header
        mode="create"
        title={getTitle('Create Tenant')}
        description={getDescription('Create a new tenant for your documentation portal')}
      />
      <CrudPage.Form>
        <TenantForm
          tenant={null}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          loading={loading}
        />
      </CrudPage.Form>
    </CrudPage.Root>
  )
}

export default function NewTenantPage() {
  return (
    <CrudProvider
      entity="tenants"
      config={{
        entityDisplayName: 'Tenant',
        entityDisplayNamePlural: 'Tenants'
      }}
    >
      <Suspense fallback={<CrudPage.Skeleton />}>
        <NewTenantContent />
      </Suspense>
    </CrudProvider>
  )
}