'use client'

import React, { createContext, useContext, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAdmin } from '@/components/admin/AdminProvider'

const CrudContext = createContext(null)

export const useCrud = () => {
  const context = useContext(CrudContext)
  if (!context) {
    throw new Error('useCrud must be used within a CrudProvider')
  }
  return context
}

const CrudProvider = ({
  children,
  entity,
  config = {}
}) => {
  const router = useRouter()
  const { showSuccess, showError } = useAdmin()

  const {
    baseUrl = '/admin',
    entityDisplayName,
    entityDisplayNamePlural
  } = config

  // Create a stable query client instance
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30000,
        retry: 2,
        refetchOnWindowFocus: false
      },
      mutations: {
        retry: 1,
        onError: (error) => {
          console.error(`${entity} mutation error:`, error)
        }
      },
    },
  }))

  const value = useMemo(() => ({
    entity,
    entityDisplayName: entityDisplayName || entity,
    entityDisplayNamePlural: entityDisplayNamePlural || `${entity}s`,
    config,
    router,
    showSuccess,
    showError,
    baseUrl,

    // Navigation helpers
    navigateToList: () => router.push(baseUrl),
    navigateToCreate: () => router.push(`${baseUrl}/${entity}/new`),
    navigateToEdit: (id, params = {}) => {
      const searchParams = new URLSearchParams(params).toString()
      const url = `${baseUrl}/${entity}/${id}${searchParams ? `?${searchParams}` : ''}`
      router.push(url)
    },

    // Success handlers
    handleCreateSuccess: (data, customMessage) => {
      const message = customMessage || `${entityDisplayName} created successfully`
      showSuccess(message)
    },

    handleUpdateSuccess: (data, customMessage) => {
      const message = customMessage || `${entityDisplayName} updated successfully`
      showSuccess(message)
    },

    handleDeleteSuccess: (data, customMessage) => {
      const message = customMessage || `${entityDisplayName} deleted successfully`
      showSuccess(message)
    },

    // Error handlers
    handleError: (error, operation = 'operation') => {
      const message = error?.message || `Failed to ${operation} ${entityDisplayName.toLowerCase()}`
      showError(message, error)
    }

  }), [
    entity,
    entityDisplayName,
    entityDisplayNamePlural,
    config,
    router,
    showSuccess,
    showError,
    baseUrl
  ])

  return (
    <QueryClientProvider client={queryClient}>
      <CrudContext.Provider value={value}>
        {children}
      </CrudContext.Provider>
    </QueryClientProvider>
  )
}

CrudProvider.displayName = 'CrudProvider'

export default CrudProvider