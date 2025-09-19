'use client'

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

const TenantContext = createContext({ selectedTenantId: '', setSelectedTenantId: () => {} })

export function TenantProvider({ children }) {
  const [selectedTenantId, setSelectedTenantId] = useState('')

  // hydrate from localStorage
  useEffect(() => {
    try {
      const v = localStorage.getItem('admin.selectedTenantId')
      if (v) setSelectedTenantId(v)
    } catch {}
  }, [])

  // persist
  useEffect(() => {
    try { if (selectedTenantId) localStorage.setItem('admin.selectedTenantId', selectedTenantId) } catch {}
  }, [selectedTenantId])

  const value = useMemo(() => ({ selectedTenantId, setSelectedTenantId }), [selectedTenantId])
  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>
}

export const useTenant = () => useContext(TenantContext)


