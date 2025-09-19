'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { CompactSelect } from '@/components/custom/form-utils/compact-forms'
import { listOpenApiSpecs } from '@/api/docApi'
import { usePublisher, insertJsx$ } from '@mdxeditor/editor'

const OpenApiPicker = ({ tenantId, onInserted }) => {
  const insertJsx = usePublisher(insertJsx$)
  const resolvedTenantId = useMemo(() => tenantId || '', [tenantId])
  const [specs, setSpecs] = useState([])
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState('')

  // Format specs for select dropdown
  const specItems = useMemo(() => {
    if (!specs.length) return []
    return specs.map(spec => ({
      value: JSON.stringify({
        _id: spec._id,
        name: spec.name,
        version: spec.version,
        tenantId: spec.tenantId
      }),
      label: `${spec.name}@${spec.version}`
    }))
  }, [specs])

  useEffect(() => {
    let active = true
    async function load() {
      if (!resolvedTenantId) {
        setSpecs([])
        return
      }
      try {
        setLoading(true)
        const res = await listOpenApiSpecs(resolvedTenantId)
        const list = Array.isArray(res) ? res : (res?.data || [])
        if (!active) return
        setSpecs(list)
      } catch (error) {
        console.error('Failed to load OpenAPI specs:', error)
        if (active) setSpecs([])
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [resolvedTenantId])

  const handleInsertSpec = (value) => {
    if (!value) return

    try {
      const specData = JSON.parse(value)

      // Insert JSX component with all necessary props
      insertJsx({
        name: 'OpenApi',
        kind: 'flow',
        props: {
          specName: specData.name,
          version: specData.version,
          tenantId: specData.tenantId,
          specId: specData._id
        }
      })

      // Reset selection and call callback
      setSelected('')
      onInserted?.()
    } catch (error) {
      console.error('Failed to parse spec data:', error)
    }
  }

  if (!resolvedTenantId) {
    return (
      <div className="ml-2 w-64">
        <div className="text-sm text-muted-foreground px-3 py-2 bg-muted rounded">
          Select tenant to insert OpenAPI spec
        </div>
      </div>
    )
  }

  return (
    <div className="ml-2 w-64">
      <CompactSelect
        value={selected}
        onValueChange={(value) => {
          setSelected(value)
          handleInsertSpec(value)
        }}
        placeholder={loading ? 'Loading specs...' : 'Insert OpenAPI spec...'}
        items={specItems}
        disabled={loading || !specItems.length}
        className="text-sm"
      />
      {!loading && !specItems.length && (
        <p className="text-xs text-muted-foreground mt-1">
          No OpenAPI specs found for this tenant
        </p>
      )}
    </div>
  )
}

export default OpenApiPicker


