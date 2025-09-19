'use client'

import React, { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import TenantList from './tenant/TenantList'
import DocumentList from './DocumentList'
import OpenApiSpecList from './OpenApiSpecList'
import {
  useTenantsQuery,
  useDeleteTenantMutation,
  useDocumentsQuery,
  useDeleteDocumentMutation,
  useDuplicateDocumentMutation,
  useOpenApiSpecsQuery,
  useDeleteOpenApiSpecMutation
} from '@/hooks/useAdminAPI'
import { useAdmin } from './AdminProvider'
import AdminSectionIntro from './AdminSectionIntro'

const AdminDashboard = () => {
  const router = useRouter()
  const search = useSearchParams()

  const {
    activeSection,
    setActiveSection,
    selectedTenantId,
    showError,
    showSuccess
  } = useAdmin()

  // Queries
  const tenantsQuery = useTenantsQuery()
  const documentsQuery = useDocumentsQuery(selectedTenantId, 'en')
  const specsQuery = useOpenApiSpecsQuery(selectedTenantId)

  // Mutations
  const deleteTenantMutation = useDeleteTenantMutation()
  const deleteDocumentMutation = useDeleteDocumentMutation()
  const duplicateDocumentMutation = useDuplicateDocumentMutation()
  const deleteSpec = useDeleteOpenApiSpecMutation()

  // Data extraction
  const tenants = Array.isArray(tenantsQuery.data)
    ? tenantsQuery.data
    : tenantsQuery.data?.data || tenantsQuery.data?.tenants || []

  const documents = Array.isArray(documentsQuery.data)
    ? documentsQuery.data
    : documentsQuery.data?.data || []

  const openApiSpecs = Array.isArray(specsQuery.data)
    ? specsQuery.data
    : (specsQuery.data?.data || [])

  // Initialize from query params for SPA-like deep links
  useEffect(() => {
    const section = search.get('tab')
    if (section && ['tenants', 'documents', 'openapi'].includes(section)) {
      setActiveSection(section)
    }
  }, [search, setActiveSection])

  // Event handlers
  const handleCreateClick = () => {
    switch (activeSection) {
      case 'tenants':
        router.push('/admin/tenants/new')
        break
      case 'documents':
        router.push('/admin/docs/new')
        break
      case 'openapi':
        router.push(`/admin/openapi/new${selectedTenantId ? `?tenantId=${selectedTenantId}` : ''}`)
        break
    }
  }

  const handleEditTenant = (tenant) => {
    router.push(`/admin/tenants/${tenant._id}`)
  }

  const handleDeleteTenant = async (tenantId) => {
    try {
      await deleteTenantMutation.mutateAsync(tenantId)
      showSuccess('Tenant deleted successfully')
    } catch (error) {
      showError('Failed to delete tenant', error)
    }
  }

  const handleEditDocument = (document) => {
    const preferred = document.translations?.find(t => t.locale === 'en') || document.translations?.[0]
    const locale = preferred?.locale || 'en'
    const tid = document.tenantId || selectedTenantId
    if (!tid) {
      showError('Please select a tenant first')
      return
    }
    router.push(`/admin/docs/${tid}/${locale}/${encodeURIComponent(document.slug)}`)
  }

  const handleDeleteDocument = async ({ tenantId, locale, slug }) => {
    try {
      await deleteDocumentMutation.mutateAsync({ tenantId, locale, slug })
      showSuccess('Document deleted successfully')
    } catch (error) {
      showError('Failed to delete document', error)
    }
  }

  const handleDuplicateDocument = async (document) => {
    try {
      await duplicateDocumentMutation.mutateAsync(document)
      showSuccess('Document duplicated successfully')
    } catch (error) {
      showError('Failed to duplicate document', error)
    }
  }

  // Counts for sidebar badges
  const counts = {
    tenants: tenants.length,
    documents: documents.length,
    openapi: openApiSpecs.length
  }

  return (
    <>
      <AdminSectionIntro counts={counts} onCreateClick={handleCreateClick} className="mb-4" />

      {activeSection === 'tenants' && (
        <TenantList
          tenants={tenants}
          onEdit={handleEditTenant}
          onDelete={handleDeleteTenant}
          loading={tenantsQuery.isLoading}
        />
      )}

      {activeSection === 'documents' && (
        <>
          {!selectedTenantId && (
            <div className="flex items-center justify-center py-16">
              <div className="text-center">
                <div className="text-muted-foreground text-lg mb-2">
                  No Tenant Selected
                </div>
                <p className="text-sm text-muted-foreground">
                  Select a tenant from the header to manage documents
                </p>
              </div>
            </div>
          )}

          {selectedTenantId && (
            <DocumentList
              documents={documents}
              tenants={tenants}
              onEdit={handleEditDocument}
              onDelete={handleDeleteDocument}
              onDuplicate={handleDuplicateDocument}
              loading={documentsQuery.isLoading}
            />
          )}
        </>
      )}

      {activeSection === 'openapi' && (
        <>
          {!selectedTenantId && (
            <div className="flex items-center justify-center py-16">
              <div className="text-center">
                <div className="text-muted-foreground text-lg mb-2">
                  No Tenant Selected
                </div>
                <p className="text-sm text-muted-foreground">
                  Select a tenant from the header to manage OpenAPI specifications
                </p>
              </div>
            </div>
          )}

          {selectedTenantId && (
            <OpenApiSpecList
              specs={openApiSpecs}
              loading={specsQuery.isLoading}
              onEdit={(s) => router.push(`/admin/openapi/${encodeURIComponent(s.name)}?tenantId=${selectedTenantId}&version=${encodeURIComponent(s.version || 'v1')}`)}
              onDelete={async (s) => {
                if (!confirm(`Delete spec ${s.name}@${s.version}?`)) return
                try {
                  await deleteSpec.mutateAsync({ tenantId: selectedTenantId, name: s.name })
                  showSuccess('OpenAPI specification deleted successfully')
                } catch (error) {
                  showError('Failed to delete OpenAPI specification', error)
                }
              }}
            />
          )}
        </>
      )}
    </>
  )
}

export default AdminDashboard