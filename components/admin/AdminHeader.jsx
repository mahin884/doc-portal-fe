'use client'

import React from 'react'
import { Badge } from '@/components/ui/badge'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Building2 } from 'lucide-react'
import { useAdmin } from './AdminProvider'
import { cn } from '@/lib/utils'
import sectionInfo from './sectionInfo'

const AdminHeader = ({
  tenants = [],
  onCreateClick,
  className,
  counts = {}
}) => {
  const {
    activeSection,
    selectedTenantId,
    setSelectedTenantId,
    sidebarCollapsed
  } = useAdmin()

  const currentSection = sectionInfo[activeSection] || sectionInfo.tenants
  const selectedTenant = tenants.find(t => t._id === selectedTenantId)

  return (
    <div className={cn(
      "bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60",
      className
    )}>
      <div className="px-6 py-2">
        {/* Top row with breadcrumbs and tenant selector */}
        <div className="flex items-center justify-between mb-0">
          <Breadcrumb className="text-sm">
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/admin" className="flex items-center gap-2">
                  <Building2 className="w-4 h-4" />
                  Admin
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="font-medium">
                  {currentSection.title}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          {/* Tenant Selector */}
          <div className="flex items-center gap-2">
            <div className="text-xs text-muted-foreground">
              Current Tenant:
            </div>
            <Select
              value={selectedTenantId || "__none__"}
              onValueChange={(value) => setSelectedTenantId(value === "__none__" ? "" : value)}
            >
              <SelectTrigger className="w-48 h-8 py-1 px-2 text-sm">
                <SelectValue placeholder="Select tenant">
                  {selectedTenant && (
                    <div className="flex items-center gap-2 truncate">
                      <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0" />
                      <span className="truncate">
                        {selectedTenant.name}
                      </span>
                      <Badge variant="secondary" className="text-xs ml-auto">
                        {selectedTenant.slug}
                      </Badge>
                    </div>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">
                  <span className="text-muted-foreground">No tenant selected</span>
                </SelectItem>
                {tenants.map((tenant) => (
                  <SelectItem key={tenant._id} value={tenant._id}>
                    <div className="flex items-center gap-2 w-full">
                      <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0" />
                      <span className="flex-1">{tenant.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {tenant.slug}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* No section overview here; breadcrumbs area stays compact. */}
      </div>
    </div>
  )
}

export default AdminHeader