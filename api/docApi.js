import { handleApiRequest } from './api-handler'

// =====================
// TENANT ADMIN FUNCTIONS
// =====================

export async function fetchTenants(options = {}) {
  return handleApiRequest('GET', `/tenants`, options)
}

export async function fetchTenant(id, options = {}) {
  return handleApiRequest('GET', `/tenants/${id}`, options)
}

export async function fetchTenantBySlug(slug, options = {}) {
  // Backend exposes: GET /tenants/:slug
  return handleApiRequest('GET', `/tenants/${encodeURIComponent(slug)}`, options)
}

export async function createTenant(payload, options = {}) {
  return handleApiRequest('POST', `/tenants`, { ...options, body: payload })
}

export async function updateTenant(id, payload, options = {}) {
  return handleApiRequest('PUT', `/tenants/${id}`, { ...options, body: payload })
}

export async function deleteTenant(id, options = {}) {
  return handleApiRequest('DELETE', `/tenants/${id}`, options)
}

// =====================
// DOCUMENT ADMIN FUNCTIONS
// =====================
// Note: For admin purposes, you'll need to fetch documents across all tenants
// This might require a new backend endpoint or iterating through tenants

export async function fetchDocuments(tenantId, locale = 'en', options = {}) {
  return handleApiRequest('GET', `/${tenantId}/${locale}/docs`, options)
}

export async function fetchDocument(tenantId, locale, slug, options = {}) {
  return handleApiRequest('GET', `/${tenantId}/${locale}/docs/${encodeURIComponent(slug)}`, options)
}

export async function createDocument(tenantId, locale, payload, options = {}) {
  return handleApiRequest('POST', `/${tenantId}/${locale}/docs`, { ...options, body: payload })
}

export async function updateDocument(tenantId, locale, slug, payload, options = {}) {
  return handleApiRequest('PUT', `/${tenantId}/${locale}/docs/${encodeURIComponent(slug)}`, { ...options, body: payload })
}

export async function deleteDocument(tenantId, locale, slug, options = {}) {
  return handleApiRequest('DELETE', `/${tenantId}/${locale}/docs/${encodeURIComponent(slug)}`, options)
}

export async function fetchLocales(tenantId, options = {}) {
  return handleApiRequest('GET', `/${tenantId}/locales`, options)
}

export async function fetchPageMap(tenantId, locale, options = {}) {
  return handleApiRequest('GET', `/${tenantId}/${locale}/page-map`, options)
}

export async function listDocuments(tenantId, locale, options = {}) {
  return handleApiRequest('GET', `/${tenantId}/${locale}/docs`, options)
}

export async function getDocument(tenantId, locale, slug, options = {}) {
  return handleApiRequest('GET', `/${tenantId}/${locale}/docs/${encodeURIComponent(slug)}`, options)
}

export async function createClientDocument(tenantId, locale, payload, options = {}) {
  return handleApiRequest('POST', `/${tenantId}/${locale}/docs`, { ...options, body: payload })
}

export async function updateClientDocument(tenantId, locale, slug, payload, options = {}) {
  return handleApiRequest('PUT', `/${tenantId}/${locale}/docs/${encodeURIComponent(slug)}`, { ...options, body: payload })
}

export async function deleteClientDocument(tenantId, locale, slug, options = {}) {
  return handleApiRequest('DELETE', `/${tenantId}/${locale}/docs/${encodeURIComponent(slug)}`, options)
}

export async function searchDocuments(tenantId, locale, q, options = {}) {
  const { limit, cursor } = options || {}
  const searchParams = new URLSearchParams()
  if (q != null) searchParams.set('q', q)
  if (typeof limit !== 'undefined') searchParams.set('limit', String(limit))
  if (typeof cursor !== 'undefined' && cursor !== null) searchParams.set('cursor', String(cursor))
  return handleApiRequest('GET', `/${tenantId}/${locale}/search?${searchParams.toString()}`, options)
}

export async function getTOC(tenantId, locale, slug, options = {}) {
  return handleApiRequest('GET', `/${tenantId}/${locale}/docs/${encodeURIComponent(slug)}/toc`, options)
}

export async function triggerReindex(payload, options = {}) {
  return handleApiRequest('POST', `/webhooks/reindex`, { ...options, body: payload })
}


// =====================
// OPENAPI SPEC FUNCTIONS
// =====================

export async function fetchOpenApiSpec(tenantId, name, version, options = {}) {
  const search = new URLSearchParams()
  if (version) search.set('version', version)
  const qs = search.toString()
  return handleApiRequest('GET', `/${tenantId}/openapi/${encodeURIComponent(name)}${qs ? `?${qs}` : ''}`, options)
}

export async function listOpenApiSpecs(tenantId, options = {}) {
  return handleApiRequest('GET', `/${tenantId}/openapi`, options)
}

export async function createOpenApiSpec(tenantId, payload, options = {}) {
  return handleApiRequest('POST', `/${tenantId}/openapi`, { ...options, body: payload })
}

export async function updateOpenApiSpec(tenantId, name, payload, options = {}) {
  return handleApiRequest('PUT', `/${tenantId}/openapi/${encodeURIComponent(name)}`, { ...options, body: payload })
}

export async function deleteOpenApiSpec(tenantId, name, options = {}) {
  return handleApiRequest('DELETE', `/${tenantId}/openapi/${encodeURIComponent(name)}`, options)
}

// =====================
// DOCUMENT CLONE FUNCTION
// =====================

export async function cloneDocument(tenantId, locale, slug, payload, options = {}) {
  return handleApiRequest('POST', `/${tenantId}/${locale}/docs/${encodeURI(slug)}/clone`, { ...options, body: payload })
}


