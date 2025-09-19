'use client'

import React, { useCallback, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Form } from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { CompactInput, CompactSelect } from '@/components/custom/form-utils/compact-forms'
import { Code, FileText, Settings, Info } from 'lucide-react'

// Validation schema
const openApiSchema = z.object({
  tenantId: z.string().min(1, 'Tenant is required'),
  name: z.string().min(1, 'Name is required'),
  version: z.string().min(1, 'Version is required'),
  format: z.enum(['json', 'yaml']),
  specText: z.string().refine(
    (value, ctx) => {
      if (!value.trim()) return true // Allow empty
      if (ctx.parent.format === 'json') {
        try {
          JSON.parse(value)
          return true
        } catch {
          return false
        }
      }
      return true // For YAML, we'll accept any string for now
    },
    {
      message: 'Invalid JSON format'
    }
  )
})

const OpenApiSpecForm = ({ tenants = [], initial = {}, onSubmit, onCancel, loading = false }) => {
  const isEdit = !!(initial.name && initial.name !== '')

  const defaultValues = useMemo(() => {
    const specText = initial.format === 'yaml'
      ? (initial.spec || '')
      : JSON.stringify(initial.spec || {}, null, 2)

    return {
      tenantId: initial.tenantId || '',
      name: initial.name || '',
      version: initial.version || 'v1',
      format: initial.format || 'json',
      specText: specText || ''
    }
  }, [initial])

  const form = useForm({
    resolver: zodResolver(openApiSchema),
    defaultValues,
    mode: 'onBlur'
  })

  // Tenant options for select
  const tenantItems = useMemo(() =>
    tenants.map(tenant => ({
      value: tenant._id,
      label: `${tenant.name} (${tenant.slug})`
    })), [tenants]
  )

  // Format options
  const formatItems = [
    { value: 'json', label: 'JSON' },
    { value: 'yaml', label: 'YAML' }
  ]

  const watchedValues = form.watch()
  const currentFormat = watchedValues.format

  const onSubmitForm = useCallback(async (data) => {
    try {
      const payload = {
        tenantId: data.tenantId,
        name: data.name.trim(),
        version: data.version.trim(),
        format: data.format,
        spec: data.format === 'json'
          ? (data.specText.trim() ? JSON.parse(data.specText) : {})
          : data.specText
      }
      await onSubmit(payload)
    } catch (error) {
      console.error('Form submission error:', error)
    }
  }, [onSubmit])

  // Format spec text nicely when switching from JSON to YAML or vice versa
  const handleFormatChange = useCallback((newFormat) => {
    const currentSpecText = form.getValues('specText')
    if (!currentSpecText.trim()) return

    try {
      if (currentFormat === 'json' && newFormat === 'yaml') {
        // Convert JSON to YAML (simplified - in real app you'd use a YAML library)
        const jsonObj = JSON.parse(currentSpecText)
        // For now, just pretty-print JSON as a starting point
        form.setValue('specText', JSON.stringify(jsonObj, null, 2))
      } else if (currentFormat === 'yaml' && newFormat === 'json') {
        // For now, just keep as is since we don't have YAML parser
        // In real app, you'd convert YAML to JSON
      }
    } catch {
      // If parsing fails, just keep the current text
    }
  }, [form, currentFormat])

  const getSpecPlaceholder = useCallback(() => {
    if (currentFormat === 'json') {
      return JSON.stringify({
        openapi: '3.0.0',
        info: {
          title: 'API Title',
          version: '1.0.0'
        },
        paths: {}
      }, null, 2)
    } else {
      return `openapi: 3.0.0
info:
  title: API Title
  version: 1.0.0
paths: {}`
    }
  }, [currentFormat])

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmitForm)} className="space-y-6">

        <Tabs defaultValue="basic" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="basic" className="gap-2">
              <Info className="h-4 w-4" />
              Basic Info
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2">
              <Settings className="h-4 w-4" />
              Settings
            </TabsTrigger>
            <TabsTrigger value="spec" className="gap-2">
              <Code className="h-4 w-4" />
              Specification
            </TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <CompactSelect
                    control={form.control}
                    name="tenantId"
                    label="Tenant"
                    placeholder="Select a tenant"
                    items={tenantItems}
                    required
                  />
                  <CompactInput
                    control={form.control}
                    name="name"
                    label="API Name"
                    placeholder="my-api"
                    required
                    description="Unique identifier for this API specification"
                  />
                </div>
                <CompactInput
                  control={form.control}
                  name="version"
                  label="API Version"
                  placeholder="v1"
                  required
                  description="Version of your API (e.g., v1, v2, 1.0.0)"
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Specification Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <CompactSelect
                  control={form.control}
                  name="format"
                  label="Format"
                  items={formatItems}
                  onValueChange={handleFormatChange}
                  description="Choose the format for your OpenAPI specification"
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="spec" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  API Specification
                  <Badge variant="outline" className="text-xs">
                    {currentFormat?.toUpperCase()}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    Specification Content
                  </Label>
                  <Textarea
                    {...form.register('specText')}
                    rows={20}
                    placeholder={getSpecPlaceholder()}
                    className="font-mono text-sm"
                  />
                  {form.formState.errors.specText && (
                    <p className="text-sm text-destructive mt-1">
                      {form.formState.errors.specText.message}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {currentFormat === 'json'
                      ? 'Enter your OpenAPI specification in JSON format'
                      : 'Enter your OpenAPI specification in YAML format'
                    }
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Separator />

        <div className="flex justify-end gap-3">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : isEdit ? 'Update Specification' : 'Create Specification'}
          </Button>
        </div>
      </form>
    </Form>
  )
}

OpenApiSpecForm.displayName = 'OpenApiSpecForm'

export default OpenApiSpecForm