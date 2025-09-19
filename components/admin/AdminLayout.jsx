'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import { Toaster } from '@/components/ui/sonner'
import AdminSidebar from './AdminSidebar'
import AdminHeader from './AdminHeader'
import { useAdmin } from './AdminProvider'

const AdminLayout = ({
  children,
  tenants = [],
  onCreateClick,
  counts = {},
  className
}) => {
  const { sidebarCollapsed } = useAdmin()

  return (
    <div className="min-h-screen bg-background">
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <AdminSidebar counts={counts} />

        {/* Main Content Area */}
        <div className={cn(
          "flex flex-col flex-1 overflow-hidden transition-all duration-300",
          className
        )}>
          {/* Header */}
          <AdminHeader
            tenants={tenants}
            onCreateClick={onCreateClick}
            counts={counts}
          />

          {/* Page Content */}
          <main className="flex-1 overflow-y-auto">
            <div className="p-6">
              {children}
            </div>
          </main>
        </div>
      </div>

      {/* Toast Notifications */}
      <Toaster position="top-right" />
    </div>
  )
}

export default AdminLayout