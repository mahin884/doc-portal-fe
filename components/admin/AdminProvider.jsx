'use client'

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'

const AdminContext = createContext({
  // Tenant management
  selectedTenantId: '',
  setSelectedTenantId: () => {},

  // Navigation state
  activeSection: 'tenants',
  setActiveSection: () => {},

  // UI state
  sidebarCollapsed: false,
  setSidebarCollapsed: () => {},

  // Notifications
  showToast: () => {},
  showError: () => {},
  showSuccess: () => {},
})

export function AdminProvider({ children }) {
  const [selectedTenantId, setSelectedTenantId] = useState('')
  const [activeSection, setActiveSection] = useState('tenants')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // Hydrate state from localStorage
  useEffect(() => {
    try {
      const tenantId = localStorage.getItem('admin.selectedTenantId')
      const section = localStorage.getItem('admin.activeSection')
      const collapsed = localStorage.getItem('admin.sidebarCollapsed')

      if (tenantId) setSelectedTenantId(tenantId)
      if (section && ['tenants', 'documents', 'openapi'].includes(section)) {
        setActiveSection(section)
      }
      if (collapsed === 'true') setSidebarCollapsed(true)
    } catch (e) {
      console.warn('Failed to load admin state from localStorage:', e)
    }
  }, [])

  // Persist state changes
  useEffect(() => {
    try {
      if (selectedTenantId) {
        localStorage.setItem('admin.selectedTenantId', selectedTenantId)
      }
    } catch (e) {
      console.warn('Failed to save tenant to localStorage:', e)
    }
  }, [selectedTenantId])

  useEffect(() => {
    try {
      localStorage.setItem('admin.activeSection', activeSection)
    } catch (e) {
      console.warn('Failed to save active section to localStorage:', e)
    }
  }, [activeSection])

  useEffect(() => {
    try {
      localStorage.setItem('admin.sidebarCollapsed', sidebarCollapsed.toString())
    } catch (e) {
      console.warn('Failed to save sidebar state to localStorage:', e)
    }
  }, [sidebarCollapsed])

  // Toast notification helpers
  const showToast = (message, options = {}) => {
    toast(message, options)
  }

  const showError = (message, error = null) => {
    console.error('Admin Error:', error)
    toast.error(message || 'An error occurred')
  }

  const showSuccess = (message) => {
    toast.success(message)
  }

  const value = useMemo(() => ({
    // Tenant management
    selectedTenantId,
    setSelectedTenantId,

    // Navigation state
    activeSection,
    setActiveSection,

    // UI state
    sidebarCollapsed,
    setSidebarCollapsed,

    // Notifications
    showToast,
    showError,
    showSuccess,
  }), [selectedTenantId, activeSection, sidebarCollapsed])

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  )
}

export const useAdmin = () => {
  const context = useContext(AdminContext)
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider')
  }
  return context
}

// Legacy compatibility - keep TenantProvider export
export const TenantProvider = AdminProvider
export const useTenant = () => {
  const { selectedTenantId, setSelectedTenantId } = useAdmin()
  return { selectedTenantId, setSelectedTenantId }
}