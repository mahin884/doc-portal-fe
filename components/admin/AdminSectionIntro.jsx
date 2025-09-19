'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import sectionInfo from './sectionInfo'
import { useAdmin } from './AdminProvider'

const AdminSectionIntro = ({ counts = {}, onCreateClick, className }) => {
  const { activeSection, selectedTenantId } = useAdmin()
  const current = sectionInfo[activeSection] || sectionInfo.tenants

  const disabled = (activeSection === 'documents' && !selectedTenantId) ||
                   (activeSection === 'openapi' && !selectedTenantId)

  return (
    <div className={className}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">
              {current.title}
            </h1>
            {counts[activeSection] !== undefined && (
              <Badge variant="secondary" className="text-sm">
                {counts[activeSection]} items
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground mt-1">
            {current.description}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {(activeSection === 'tenants' || activeSection === 'documents' || activeSection === 'openapi') && (
            <Button onClick={onCreateClick} disabled={disabled} className="gap-2">
              {current.createLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

export default AdminSectionIntro


