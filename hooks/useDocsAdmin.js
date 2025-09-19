import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  fetchTenants,
  createTenant,
  fetchLocales,
  getDocument,
  listDocuments,
  createDocument,
  updateDocument,
  triggerReindex
} from '@/api/docApi'

export function useLocalesQuery(tenantId, options = {}) {
  return useQuery({
    queryKey: ['locales', tenantId],
    queryFn: () => fetchLocales(tenantId),
    enabled: Boolean(tenantId),
    staleTime: 5 * 60 * 1000,
    ...options
  })
}

export function useTenantsQuery(options = {}) {
  return useQuery({
    queryKey: ['tenants'],
    queryFn: () => fetchTenants(),
    staleTime: 5 * 60 * 1000,
    ...options
  })
}

export function useCreateTenantMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload) => createTenant(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tenants'] })
  })
}

export function useDocQuery(tenantId, locale, slug, options = {}) {
  return useQuery({
    queryKey: ['doc', tenantId, locale, slug],
    queryFn: () => getDocument(tenantId, locale, slug),
    enabled: Boolean(tenantId && locale && slug) && (options.enabled ?? false),
    retry: 0,
    ...options
  })
}

export function useDocsListQuery(tenantId, locale, options = {}) {
  return useQuery({
    queryKey: ['docs', tenantId, locale],
    queryFn: () => listDocuments(tenantId, locale),
    enabled: Boolean(tenantId && locale),
    ...options
  })
}

export function useCreateDocMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ tenantId, locale, payload }) => createDocument(tenantId, locale, payload),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['doc', vars.tenantId, vars.locale, vars?.payload?.slug] })
    }
  })
}

export function useUpdateDocMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ tenantId, locale, slug, payload }) => updateDocument(tenantId, locale, slug, payload),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['doc', vars.tenantId, vars.locale, vars.slug] })
    }
  })
}

export function useReindexMutation() {
  return useMutation({
    mutationFn: ({ tenantId, slug, locale }) => triggerReindex({ tenantId, slug, locale })
  })
}


