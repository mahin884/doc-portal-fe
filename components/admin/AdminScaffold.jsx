'use client'

import React, { useMemo } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import AdminLayout from './AdminLayout'
import { useAdmin } from './AdminProvider'
import { useTenantsQuery } from '@/hooks/useAdminAPI'
import TanstackProvider from '@/context/react-query'

/**
 * AdminScaffold wraps admin routes with the dashboard chrome (sidebar + header)
 * and provides a QueryClient for data fetching.
 */
const AdminScaffoldInner = ({ children }) => {
  const router = useRouter()
  const { activeSection, selectedTenantId } = useAdmin()

  const pathname = usePathname()
  const tenantsQ = useTenantsQuery()
  const tenants = useMemo(() => (
    Array.isArray(tenantsQ.data) ? tenantsQ.data : tenantsQ.data?.data || tenantsQ.data?.tenants || []
  ), [tenantsQ.data])


  const handleCreateClick = () => {
    switch (activeSection) {
      case 'tenants':
        router.push('/admin/tenants/new')
        break
      case 'documents':
        router.push(`/admin/docs/new${selectedTenantId ? `?tenantId=${selectedTenantId}` : ''}`)
        break
      case 'openapi':
        router.push(`/admin/openapi/new${selectedTenantId ? `?tenantId=${selectedTenantId}` : ''}`)
        break
    }
  }

  return (
    <AdminLayout tenants={tenants} onCreateClick={handleCreateClick}>
      {children}
    </AdminLayout>
  )
}

const AdminScaffold = ({ children }) => (
  <TanstackProvider>
    <AdminScaffoldInner>
      {children}
    </AdminScaffoldInner>
  </TanstackProvider>
)

export default AdminScaffold


