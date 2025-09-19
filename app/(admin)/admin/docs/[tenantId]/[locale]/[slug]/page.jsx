"use client"

import { useMemo, Suspense } from 'react'
import { useParams } from 'next/navigation'
import DocumentForm from '@/components/admin/DocumentForm'
import { CrudProvider, CrudPage, CrudPageShell, useCrudForm } from '@/components/admin/crud'
import { useDocumentQuery, useTenantsQuery, useUpdateDocumentMutation } from '@/hooks/useAdminAPI'
import { useTenant } from '@/components/admin/AdminProvider'

function EditDocContent() {
  const params = useParams()
  const { selectedTenantId } = useTenant()

  const tenantId = useMemo(() => selectedTenantId || params?.tenantId, [selectedTenantId, params])
  const locale = useMemo(() => params?.locale, [params])
  const slug = useMemo(() => {
    const s = params?.slug
    return typeof s === 'string' ? decodeURIComponent(s) : s
  }, [params])

  const tenantsQuery = useTenantsQuery()
  const tenants = Array.isArray(tenantsQuery.data) ? tenantsQuery.data : tenantsQuery.data?.data || tenantsQuery.data?.tenants || []

  const docQuery = useDocumentQuery(tenantId, locale, slug)
  const updateDoc = useUpdateDocumentMutation()

  const document = useMemo(() => docQuery.data?.data || docQuery.data || null, [docQuery.data])

  const {
    handleCancel,
    loading,
    getTitle,
    getDescription,
    navigateToList,
    handleUpdateSuccess,
    handleError
  } = useCrudForm({
    entity: 'document',
    updateMutation: updateDoc,
    mode: 'edit',
    entityData: document
  })

  const handleSubmit = async (payload) => {
    try {
      await updateDoc.mutateAsync({ tenantId, locale, slug, data: payload })
      handleUpdateSuccess(null, 'Document updated successfully')
      navigateToList()
    } catch (error) {
      handleError(error, 'update')
    }
  }

  const handleLocaleChange = (newLocale) => {
    // Custom locale change handler for documents
    window.location.href = `/admin/docs/${tenantId}/${newLocale}/${encodeURIComponent(slug)}`
  }

  if (docQuery.isLoading) {
    return <CrudPage.Skeleton />
  }

  if (docQuery.isError) {
    return (
      <CrudPage.Root>
        <div className="text-center space-y-4">
          <p className="text-destructive text-lg">Failed to load document</p>
          <p className="text-muted-foreground">The document could not be found or an error occurred while loading.</p>
        </div>
      </CrudPage.Root>
    )
  }

  return (
    <CrudPageShell
      mode="edit"
      title={getTitle('Create Document', 'Edit Document')}
      description={getDescription(
        'Add a new document to your documentation portal',
        document?.translations?.[0]?.title ? `Editing "${document.translations[0].title}"` : 'Update document content and metadata'
      )}
      loading={docQuery.isLoading}
    >
      <DocumentForm
        document={document}
        tenants={tenants}
        onLocaleChange={handleLocaleChange}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        loading={loading || docQuery.isLoading}
      />
    </CrudPageShell>
  )
}

export default function EditDocPage() {
  return (
    <CrudProvider
      entity="docs"
      config={{
        entityDisplayName: 'Document',
        entityDisplayNamePlural: 'Documents'
      }}
    >
      <Suspense fallback={<CrudPage.Skeleton />}>
        <EditDocContent />
      </Suspense>
    </CrudProvider>
  )
}