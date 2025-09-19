'use client'

import React, { useCallback, useMemo } from 'react'
import dynamic from 'next/dynamic'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Form } from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { CompactInput, CompactSelect } from '@/components/custom/form-utils/compact-forms'
import { FileText, Settings, Globe, Link, Tags, Eye } from 'lucide-react'

const Editor = dynamic(() => import('@/components/admin/InitializedMDXEditor'), { ssr: false })

// Validation schema
const documentSchema = z.object({
  // Basic Info
  tenantId: z.string().min(1, 'Tenant is required'),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-/]+$/, 'Slug can only contain lowercase letters, numbers, hyphens, and forward slashes'),
  status: z.enum(['draft', 'published', 'archived']),
  visibility: z.enum(['public', 'private', 'internal']),
  order: z.coerce.number().min(0).default(0),
  category: z.string().optional(),
  parentSlug: z.string().optional(),
  tags: z.string().optional(),
  sidebarTitle: z.string().optional(),

  // Options
  asIndexPage: z.boolean().default(false),
  displayHidden: z.boolean().default(false),
  deprecated: z.boolean().default(false),
  deprecates: z.string().optional(),

  // External Link
  externalLinkHref: z.string().url().optional().or(z.literal('')),
  externalLinkTitle: z.string().optional(),

  // Translation
  locale: z.string().min(1, 'Locale is required'),
  title: z.string().min(1, 'Title is required'),
  content: z.string().min(1, 'Content is required'),
  summary: z.string().optional(),
  keywords: z.string().optional()
})

const DocumentForm = ({ document = {}, tenants = [], onSubmit, onCancel, onLocaleChange, loading = false }) => {
  const documentData = document || {}
  const isEdit = !!documentData._id
  const availableLocales = ['en', 'fr', 'es', 'de', 'zh', 'ja', 'ko']

  const normalizeDocument = useCallback((doc) => {
    if (!doc) return {
      tenantId: '', slug: '', status: 'published', tags: [], category: '', parentSlug: '', order: 0,
      visibility: 'public', sidebarTitle: '', asIndexPage: false, displayHidden: false,
      externalLink: undefined, deprecated: false, deprecates: [],
      translation: { locale: 'en', title: '', content: '', summary: '', keywords: [], sidebarTitle: '' }
    }

    const root = doc.translations ? doc : (doc.$__parent || doc.__parent || doc)
    const translations = Array.isArray(root.translations) ? root.translations : (doc.__parentArray || [])

    let translation = translations?.find(t => t?.locale === 'en') || translations?.[0]
    if (!translation) {
      translation = doc._doc && (doc._doc.locale || doc._doc.content) ? doc._doc : undefined
    }
    if (!translation && (doc.locale || doc.content)) {
      translation = doc
    }

    return {
      tenantId: root.tenantId || '',
      slug: root.slug || '',
      status: root.status || 'published',
      tags: root.tags || [],
      category: root.category || '',
      parentSlug: root.parentSlug || '',
      order: root.order ?? 0,
      visibility: root.visibility || 'public',
      sidebarTitle: root.sidebarTitle || '',
      asIndexPage: !!root.asIndexPage,
      displayHidden: !!root.displayHidden,
      externalLink: root.externalLink,
      deprecated: !!root.deprecated,
      deprecates: root.deprecates || [],
      translation: {
        locale: translation?.locale || 'en',
        title: translation?.title || '',
        content: translation?.content || '',
        summary: translation?.summary || '',
        keywords: translation?.keywords || [],
        sidebarTitle: translation?.sidebarTitle || ''
      }
    }
  }, [])

  const defaultValues = useMemo(() => {
    const normalized = normalizeDocument(documentData)
    return {
      tenantId: normalized.tenantId,
      slug: normalized.slug,
      status: normalized.status,
      visibility: normalized.visibility,
      order: normalized.order || 0,
      category: normalized.category || '',
      parentSlug: normalized.parentSlug || '',
      tags: (normalized.tags || []).join(', '),
      sidebarTitle: normalized.sidebarTitle || '',
      asIndexPage: normalized.asIndexPage,
      displayHidden: normalized.displayHidden,
      deprecated: normalized.deprecated,
      deprecates: (normalized.deprecates || []).join(', '),
      externalLinkHref: normalized.externalLink?.href || '',
      externalLinkTitle: normalized.externalLink?.title || '',
      locale: normalized.translation.locale,
      title: normalized.translation.title,
      content: normalized.translation.content,
      summary: normalized.translation.summary || '',
      keywords: (normalized.translation.keywords || []).join(', ')
    }
  }, [documentData, normalizeDocument])

  const form = useForm({
    resolver: zodResolver(documentSchema),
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

  // Status options
  const statusItems = [
    { value: 'draft', label: 'Draft' },
    { value: 'published', label: 'Published' },
    { value: 'archived', label: 'Archived' }
  ]

  // Visibility options
  const visibilityItems = [
    { value: 'public', label: 'Public' },
    { value: 'private', label: 'Private' },
    { value: 'internal', label: 'Internal' }
  ]

  // Locale options
  const localeItems = useMemo(() =>
    availableLocales.map(locale => ({
      value: locale,
      label: locale.toUpperCase()
    })), [availableLocales]
  )

  const watchedValues = form.watch()
  const isDeprecated = watchedValues.deprecated

  const onSubmitForm = useCallback(async (data) => {
    try {
      const submitData = {
        tenantId: data.tenantId,
        slug: data.slug,
        status: data.status,
        tags: data.tags ? data.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        category: data.category || undefined,
        parentSlug: data.parentSlug || undefined,
        order: parseInt(data.order) || 0,
        visibility: data.visibility,
        sidebarTitle: data.sidebarTitle || undefined,
        asIndexPage: data.asIndexPage,
        displayHidden: data.displayHidden,
        externalLink: (data.externalLinkHref || data.externalLinkTitle) ? {
          href: data.externalLinkHref || undefined,
          title: data.externalLinkTitle || undefined
        } : undefined,
        deprecated: data.deprecated,
        deprecates: data.deprecates ? data.deprecates.split(',').map(d => d.trim()).filter(Boolean) : [],
        translations: [{
          locale: data.locale,
          title: data.title,
          content: data.content,
          summary: data.summary || undefined,
          keywords: data.keywords ? data.keywords.split(',').map(k => k.trim()).filter(Boolean) : []
        }]
      }

      await onSubmit(submitData)
    } catch (error) {
      console.error('Form submission error:', error)
    }
  }, [onSubmit])

  const handleLocaleChange = useCallback((newLocale) => {
    if (onLocaleChange) {
      onLocaleChange(newLocale)
    }
  }, [onLocaleChange])

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmitForm)} className="space-y-6">

        <Tabs defaultValue="basic" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="basic" className="gap-2">
              <FileText className="h-4 w-4" />
              Basic
            </TabsTrigger>
            <TabsTrigger value="content" className="gap-2">
              <FileText className="h-4 w-4" />
              Content
            </TabsTrigger>
            <TabsTrigger value="options" className="gap-2">
              <Settings className="h-4 w-4" />
              Options
            </TabsTrigger>
            <TabsTrigger value="external" className="gap-2">
              <Link className="h-4 w-4" />
              External
            </TabsTrigger>
            <TabsTrigger value="meta" className="gap-2">
              <Tags className="h-4 w-4" />
              Meta
            </TabsTrigger>
            <TabsTrigger value="locale" className="gap-2">
              <Globe className="h-4 w-4" />
              Locale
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
                    name="slug"
                    label="Slug"
                    placeholder="getting-started/overview"
                    required
                    transform={{
                      output: (value) => value.toLowerCase()
                    }}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <CompactSelect
                    control={form.control}
                    name="status"
                    label="Status"
                    items={statusItems}
                  />
                  <CompactSelect
                    control={form.control}
                    name="visibility"
                    label="Visibility"
                    items={visibilityItems}
                  />
                  <CompactInput
                    control={form.control}
                    name="order"
                    label="Order"
                    type="number"
                    placeholder="0"
                    min="0"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <CompactInput
                    control={form.control}
                    name="category"
                    label="Category"
                    placeholder="guides, api-reference, tutorials"
                  />
                  <CompactInput
                    control={form.control}
                    name="parentSlug"
                    label="Parent Slug"
                    placeholder="getting-started"
                  />
                </div>

                <CompactInput
                  control={form.control}
                  name="tags"
                  label="Tags"
                  placeholder="tag1, tag2, tag3"
                  description="Comma-separated list of tags"
                />

                <CompactInput
                  control={form.control}
                  name="sidebarTitle"
                  label="Sidebar Title"
                  placeholder="Custom sidebar title (optional)"
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="options" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Document Options</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="asIndexPage">Use as Index Page</Label>
                      <p className="text-sm text-muted-foreground">
                        Display this document as the index page for its parent
                      </p>
                    </div>
                    <Switch
                      id="asIndexPage"
                      checked={form.watch('asIndexPage')}
                      onCheckedChange={(checked) => form.setValue('asIndexPage', checked)}
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="displayHidden">Display Hidden</Label>
                      <p className="text-sm text-muted-foreground">
                        Show this document even when it's marked as hidden
                      </p>
                    </div>
                    <Switch
                      id="displayHidden"
                      checked={form.watch('displayHidden')}
                      onCheckedChange={(checked) => form.setValue('displayHidden', checked)}
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="deprecated">Deprecated</Label>
                      <p className="text-sm text-muted-foreground">
                        Mark this document as deprecated
                      </p>
                    </div>
                    <Switch
                      id="deprecated"
                      checked={form.watch('deprecated')}
                      onCheckedChange={(checked) => form.setValue('deprecated', checked)}
                    />
                  </div>

                  {isDeprecated && (
                    <CompactInput
                      control={form.control}
                      name="deprecates"
                      label="Deprecates"
                      placeholder="old-slug-1, old-slug-2"
                      description="Comma-separated list of deprecated slugs"
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="external" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>External Link (Optional)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <CompactInput
                    control={form.control}
                    name="externalLinkHref"
                    label="External Link URL"
                    placeholder="https://example.com/docs"
                    type="url"
                  />
                  <CompactInput
                    control={form.control}
                    name="externalLinkTitle"
                    label="External Link Title"
                    placeholder="External Documentation"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="meta" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Metadata & SEO</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <CompactInput
                  control={form.control}
                  name="summary"
                  label="Summary"
                  placeholder="Brief summary of the document"
                  description="Used for SEO meta description and document previews"
                />
                <CompactInput
                  control={form.control}
                  name="keywords"
                  label="Keywords"
                  placeholder="keyword1, keyword2, keyword3"
                  description="Comma-separated list of SEO keywords"
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="locale" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Localization</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <CompactSelect
                  control={form.control}
                  name="locale"
                  label="Document Locale"
                  items={localeItems}
                  onValueChange={handleLocaleChange}
                />
                <CompactInput
                  control={form.control}
                  name="title"
                  label="Title"
                  placeholder="Document title"
                  required
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="content" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Document Content
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Label className="text-sm font-medium flex items-center gap-2">
                    Content *
                    <Badge variant="outline" className="text-xs">
                      MDX Editor
                    </Badge>
                  </Label>
                  <div className="border rounded-md">
                    <Editor
                      tenantId={watchedValues.tenantId}
                      markdown={watchedValues.content || ''}
                      onChange={(content) => form.setValue('content', content, { shouldValidate: true })}
                    />
                  </div>
                  {form.formState.errors.content && (
                    <p className="text-sm text-destructive mt-1">
                      {form.formState.errors.content.message}
                    </p>
                  )}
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
            {loading ? 'Saving...' : isEdit ? 'Update Document' : 'Create Document'}
          </Button>
        </div>
      </form>
    </Form>
  )
}

DocumentForm.displayName = 'DocumentForm'

export default DocumentForm