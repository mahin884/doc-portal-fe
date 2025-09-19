'use client'

import React, { memo } from 'react'
import CrudPage from './CrudPage'

/**
 * Small composition helper to reduce repeated page markup across admin CRUD screens.
 * Usage:
 * <CrudPageShell mode="edit" title="Edit Foo" description="..." loading={isLoading}>
 *   <YourForm ... />
 * </CrudPageShell>
 */
const CrudPageShell = memo(({
  mode = 'create',
  title,
  description,
  loading = false,
  className,
  children
}) => (
  <CrudPage.Root className={className}>
    <CrudPage.Header
      mode={mode}
      title={title}
      description={description}
      loading={loading}
    />
    <CrudPage.Form>
      {children}
    </CrudPage.Form>
  </CrudPage.Root>
))

CrudPageShell.displayName = 'CrudPageShell'

export default CrudPageShell


