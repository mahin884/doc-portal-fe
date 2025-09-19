'use client'

import React, { memo, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { useCrud } from './CrudProvider'

// Base layout component with consistent styling
const CrudPageLayout = memo(({
  children,
  className = "container max-w-6xl mx-auto py-6"
}) => (
  <div className={className}>
    {children}
  </div>
))

CrudPageLayout.displayName = 'CrudPageLayout'

// Header component with title and actions
const CrudPageHeader = memo(({
  title,
  description,
  actions,
  mode = 'create',
  loading = false
}) => {
  const { navigateToList } = useCrud()

  if (loading) {
    return (
      <div className="flex items-center justify-between mb-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-10 w-24" />
      </div>
    )
  }

  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <Badge variant={mode === 'edit' ? 'secondary' : 'default'}>
            {mode === 'edit' ? 'Edit Mode' : 'Create Mode'}
          </Badge>
        </div>
        {description && (
          <p className="text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="flex items-center gap-2">
        {actions}
        <Button variant="outline" onClick={navigateToList}>
          Back to List
        </Button>
      </div>
    </div>
  )
})

CrudPageHeader.displayName = 'CrudPageHeader'

// Loading skeleton component
const CrudPageSkeleton = memo(() => (
  <CrudPageLayout>
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-10 w-24" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    </div>
  </CrudPageLayout>
))

CrudPageSkeleton.displayName = 'CrudPageSkeleton'

// Main page composition root
const CrudPageRoot = memo(({
  children,
  className
}) => (
  <CrudPageLayout className={className}>
    {children}
  </CrudPageLayout>
))

CrudPageRoot.displayName = 'CrudPageRoot'

// Form container component
const CrudPageForm = memo(({ children }) => (
  <div className="space-y-6">
    {children}
  </div>
))

CrudPageForm.displayName = 'CrudPageForm'

// Compose all components
const CrudPage = {
  Root: CrudPageRoot,
  Header: CrudPageHeader,
  Form: CrudPageForm,
  Skeleton: CrudPageSkeleton
}

export default CrudPage