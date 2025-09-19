"use client"

import { useState, useMemo, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import DocumentForm from '@/components/admin/DocumentForm'
import { CrudProvider, CrudPageShell, useCrudForm, CrudPage } from '@/components/admin/crud'
import { useCreateDocumentMutation, useTenantsQuery } from '@/hooks/useAdminAPI'
import { useTenant } from '@/components/admin/AdminProvider'

function NewDocContent() {
  const search = useSearchParams()
  const { selectedTenantId } = useTenant()
  const preselectedTenant = useMemo(() => selectedTenantId || search?.get('tenantId') || '', [selectedTenantId, search])

  const tenantsQuery = useTenantsQuery()
  const tenants = Array.isArray(tenantsQuery.data) ? tenantsQuery.data : tenantsQuery.data?.data || tenantsQuery.data?.tenants || []

  const createDoc = useCreateDocumentMutation()

  const {
    handleCancel,
    loading,
    getTitle,
    getDescription,
    navigateToList,
    handleCreateSuccess,
    handleError
  } = useCrudForm({
    entity: 'document',
    createMutation: createDoc,
    mode: 'create'
  })

  const handleSubmit = async (payload) => {
    try {
      const locale = payload?.translations?.[0]?.locale || 'en'
      await createDoc.mutateAsync({ tenantId: payload.tenantId, locale, data: payload })
      handleCreateSuccess(null, 'Document created successfully')
      navigateToList()
    } catch (error) {
      handleError(error, 'create')
    }
  }

  return (
    <CrudPageShell
      mode="create"
      title={getTitle('Create Document')}
      description={getDescription('Add a new document to your documentation portal')}
    >
      <DocumentForm
        document={{ tenantId: preselectedTenant }}
        tenants={tenants}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        loading={loading}
      />
    </CrudPageShell>
  )
}

export default function NewDocPage() {
  return (
    <CrudProvider
      entity="docs"
      config={{
        entityDisplayName: 'Document',
        entityDisplayNamePlural: 'Documents'
      }}
    >
      <Suspense fallback={<CrudPage.Skeleton />}>
        <NewDocContent />
      </Suspense>
    </CrudProvider>
  )
}