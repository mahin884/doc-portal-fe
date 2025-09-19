import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTenant } from '@/components/admin/AdminProvider'
import {
  fetchTenants,
  fetchTenant,
  createTenant,
  updateTenant,
  deleteTenant,
  fetchDocuments,
  fetchDocument,
  createDocument,
  updateDocument,
  deleteDocument,
  listOpenApiSpecs,
  createOpenApiSpec,
  updateOpenApiSpec,
  deleteOpenApiSpec,
  fetchOpenApiSpec,
  cloneDocument
} from '@/api/docApi'
import { revalidateClientTags } from '@/lib/revalidate'

// =====================
// TENANT HOOKS
// =====================

// Get all tenants
export const useTenantsQuery = (params = {}) => {
  return useQuery({
    queryKey: ['tenants', params],
    queryFn: () => {
      const options = {}
      // Add query parameters if needed
      if (Object.keys(params).length > 0) {
        const searchParams = new URLSearchParams()
        Object.entries(params).forEach(([key, value]) => {
          if (value && value !== 'all') searchParams.append(key, value)
        })
        // You might need to modify the API to handle query params
      }
      return fetchTenants(options)
    },
    staleTime: 30000, // 30 seconds
  })
}

// Get single tenant
export const useTenantQuery = (id) => {
  return useQuery({
    queryKey: ['tenant', id],
    queryFn: () => fetchTenant(id),
    enabled: !!id,
  })
}

// Create tenant mutation
export const useCreateTenantMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data) => createTenant(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenants'] })
    },
  })
}

// Update tenant mutation
export const useUpdateTenantMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }) => updateTenant(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['tenants'] })
      queryClient.invalidateQueries({ queryKey: ['tenant', variables.id] })
    },
  })
}

// Delete tenant mutation
export const useDeleteTenantMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) => deleteTenant(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenants'] })
    },
  })
}

// =====================
// DOCUMENT HOOKS
// =====================

// Get all documents (requires tenantId and locale)
export const useDocumentsQuery = (_tenantId, locale = 'en') => {
  const { selectedTenantId } = useTenant()
  const tenantId = _tenantId || selectedTenantId
  return useQuery({
    queryKey: ['documents', tenantId, locale],
    queryFn: () => fetchDocuments(tenantId, locale),
    enabled: !!tenantId,
    staleTime: 30000, // 30 seconds
  })
}

// Get single document
export const useDocumentQuery = (_tenantId, locale, slug) => {
  const { selectedTenantId } = useTenant()
  const tenantId = _tenantId || selectedTenantId
  return useQuery({
    queryKey: ['document', tenantId, locale, slug],
    queryFn: () => fetchDocument(tenantId, locale, slug),
    enabled: !!(tenantId && locale && slug),
  })
}

// Create document mutation
export const useCreateDocumentMutation = () => {
  const queryClient = useQueryClient()
  const { selectedTenantId } = useTenant()

  return useMutation({
    mutationFn: ({ tenantId, locale, data }) => createDocument(tenantId || selectedTenantId, locale, data),
    onSuccess: (data, variables) => {
      const tid = variables.tenantId || selectedTenantId
      queryClient.invalidateQueries({ queryKey: ['documents', tid, variables.locale] })
      // Revalidate client caches
      const slug = variables?.data?.slug
      const tags = [`page-map:${tid}:${variables.locale}`]
      if (slug) tags.push(`doc:${tid}:${variables.locale}:${slug}`)
      revalidateClientTags(tags)
    },
  })
}

// Update document mutation
export const useUpdateDocumentMutation = () => {
  const queryClient = useQueryClient()
  const { selectedTenantId } = useTenant()

  return useMutation({
    mutationFn: ({ tenantId, locale, slug, data }) => updateDocument(tenantId || selectedTenantId, locale, slug, data),
    onSuccess: (data, variables) => {
      const tid = variables.tenantId || selectedTenantId
      queryClient.invalidateQueries({ queryKey: ['documents', tid, variables.locale] })
      queryClient.invalidateQueries({ queryKey: ['document', tid, variables.locale, variables.slug] })
      revalidateClientTags([
        `page-map:${tid}:${variables.locale}`,
        `doc:${tid}:${variables.locale}:${variables.slug}`
      ])
    },
  })
}

// Delete document mutation
export const useDeleteDocumentMutation = () => {
  const queryClient = useQueryClient()
  const { selectedTenantId } = useTenant()

  return useMutation({
    mutationFn: ({ tenantId, locale, slug }) => deleteDocument(tenantId || selectedTenantId, locale, slug),
    onSuccess: (data, variables) => {
      const tid = variables.tenantId || selectedTenantId
      queryClient.invalidateQueries({ queryKey: ['documents', tid, variables.locale] })
      revalidateClientTags([
        `page-map:${tid}:${variables.locale}`,
        `doc:${tid}:${variables.locale}:${variables.slug}`
      ])
    },
  })
}

// =====================
// UTILITY HOOKS
// =====================

// Duplicate/clone document
export const useDuplicateDocumentMutation = () => {
  const { selectedTenantId } = useTenant()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (document) => {
      const sourceLocale = document.translations?.[0]?.locale || 'en'
      const payload = {
        newSlug: `${document.slug}-copy`,
        targetLocale: sourceLocale,
        overrides: {
          docFields: { parentSlug: document.parentSlug },
          translation: { title: `${document.translations?.[0]?.title || 'Untitled'} (Copy)` }
        }
      }
      const tenantId = document.tenantId || selectedTenantId
      if (!tenantId) {
        throw new Error('No tenant selected. Please choose a tenant before duplicating.')
      }
      return cloneDocument(tenantId, sourceLocale, document.slug, payload)
    },
    onSuccess: (_data, vars) => {
      const tid = vars?.tenantId || selectedTenantId
      const loc = vars?.translations?.[0]?.locale || 'en'
      qc.invalidateQueries({ queryKey: ['documents', tid, loc] })
    }
  })
}

// Reindex documents (trigger search index rebuild)
export const useReindexMutation = () => {
  return useMutation({
    mutationFn: (params) => {
      // You'll need to add this function to docApi.js if needed
      console.log('Reindex triggered with params:', params)
      return Promise.resolve({ success: true })
    },
  })
}

// =====================
// OPENAPI SPEC HOOKS
// =====================

export const useOpenApiSpecsQuery = (_tenantId) => {
  const { selectedTenantId } = useTenant()
  const tenantId = _tenantId || selectedTenantId
  return useQuery({
    queryKey: ['openapi-specs', tenantId],
    queryFn: () => listOpenApiSpecs(tenantId),
    enabled: !!tenantId,
    staleTime: 30000,
  })
}

export const useOpenApiSpecQuery = (_tenantId, name, version) => {
  const { selectedTenantId } = useTenant()
  const tenantId = _tenantId || selectedTenantId
  return useQuery({
    queryKey: ['openapi-spec', tenantId, name, version],
    queryFn: () => fetchOpenApiSpec(tenantId, name, version),
    enabled: !!(tenantId && name),
  })
}

export const useCreateOpenApiSpecMutation = () => {
  const qc = useQueryClient()
  const { selectedTenantId } = useTenant()
  return useMutation({
    mutationFn: ({ tenantId, payload }) => createOpenApiSpec(tenantId || selectedTenantId, payload),
    onSuccess: (_data, vars) => {
      const tid = vars.tenantId || selectedTenantId
      qc.invalidateQueries({ queryKey: ['openapi-specs', tid] })
    },
  })
}

export const useUpdateOpenApiSpecMutation = () => {
  const qc = useQueryClient()
  const { selectedTenantId } = useTenant()
  return useMutation({
    mutationFn: ({ tenantId, name, payload }) => updateOpenApiSpec(tenantId || selectedTenantId, name, payload),
    onSuccess: (_data, vars) => {
      const tid = vars.tenantId || selectedTenantId
      qc.invalidateQueries({ queryKey: ['openapi-specs', tid] })
      qc.invalidateQueries({ queryKey: ['openapi-spec', tid, vars.name, vars.payload?.version] })
    },
  })
}

export const useDeleteOpenApiSpecMutation = () => {
  const qc = useQueryClient()
  const { selectedTenantId } = useTenant()
  return useMutation({
    mutationFn: ({ tenantId, name }) => deleteOpenApiSpec(tenantId || selectedTenantId, name),
    onSuccess: (_data, vars) => {
      const tid = vars.tenantId || selectedTenantId
      qc.invalidateQueries({ queryKey: ['openapi-specs', tid] })
    },
  })
}