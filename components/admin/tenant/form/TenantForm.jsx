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
import { CompactInput, CompactSelect } from '@/components/custom/form-utils/compact-forms'
import { useAdmin } from '../../AdminProvider'
import { Building2, Palette, Settings, Globe, Users, Shield, Navigation } from 'lucide-react'
import NavigationSection from './NavigationSection'
import FooterSection from './FooterSection'

// Validation schema
const tenantSchema = z.object({
  // Basic Info
  name: z.string().min(1, 'Name is required'),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  domain: z.string().optional(),
  description: z.string().optional(),
  logo: z.string().url().optional().or(z.literal('')),
  favicon: z.string().url().optional().or(z.literal('')),
  status: z.enum(['active', 'suspended', 'deleted']),

  // Theme settings
  themeMode: z.enum(['light', 'dark', 'system']),
  palette: z.string(),
  primaryColor: z.string(),
  secondaryColor: z.string(),
  accentColor: z.string(),
  customCSS: z.string().optional(),
  navbarStyle: z.enum(['solid', 'translucent']),

  // Features
  editLink: z.boolean(),
  themeSwitchEnabled: z.boolean(),
  enableSearch: z.boolean(),
  sidebarToggleButton: z.boolean(),

  // TOC
  tocFloat: z.boolean(),
  tocTitle: z.string(),
  tocBackToTop: z.string(),

  // Banner
  bannerEnabled: z.boolean(),
  bannerContent: z.string().optional(),
  bannerDismissible: z.boolean(),
  bannerStyle: z.enum(['info', 'warning', 'success', 'neutral']),

  // Localization
  defaultLocale: z.string(),
  supportedLocales: z.string(),

  // Repository
  docsRepositoryBase: z.string().optional(),
  feedbackContent: z.string(),
  feedbackLabels: z.string(),

  // Social
  socialGithub: z.string().optional(),
  socialTwitter: z.string().optional(),
  socialDiscord: z.string().optional(),
  socialWebsite: z.string().optional(),

  // Navigation
  navbarItems: z.array(
    z.object({
      href: z.string().min(1, 'Link is required'),
      title: z.string().optional().or(z.literal('')),
      text: z.string().optional().or(z.literal(''))
    })
  ).default([])
  ,
  // Footer
  footerContent: z.string().optional().or(z.literal('')),
  footerLinks: z.array(
    z.object({
      href: z.string().min(1, 'Link is required'),
      title: z.string().min(1, 'Title is required')
    })
  ).default([])
  ,
  // External shortcuts (custom links)
  customLinks: z.array(
    z.object({
      href: z.string().min(1, 'Link is required'),
      title: z.string().optional().or(z.literal('')),
      text: z.string().optional().or(z.literal(''))
    })
  ).default([])
})

const TenantForm = ({ tenant = null, onSubmit, onCancel, loading = false }) => {
  const { showError } = useAdmin()
  const isEdit = !!tenant

  const defaultValues = useMemo(() => ({
    // Basic Info
    name: tenant?.name || '',
    slug: tenant?.slug || '',
    domain: tenant?.domain || '',
    description: tenant?.description || '',
    logo: tenant?.logo || '',
    favicon: tenant?.favicon || '',
    status: tenant?.status || 'active',

    // Theme settings
    themeMode: tenant?.settings?.themeMode || 'light',
    palette: tenant?.settings?.palette || 'blue',
    primaryColor: tenant?.settings?.primaryColor || '#0070f3',
    secondaryColor: tenant?.settings?.secondaryColor || '#666666',
    accentColor: tenant?.settings?.accentColor || '#ff6b6b',
    customCSS: tenant?.settings?.customCSS || '',
    navbarStyle: tenant?.settings?.navbarStyle || 'solid',

    // Features
    editLink: tenant?.settings?.editLink ?? true,
    themeSwitchEnabled: tenant?.settings?.themeSwitchEnabled ?? true,
    enableSearch: tenant?.settings?.enableSearch ?? true,
    sidebarToggleButton: tenant?.settings?.sidebar?.toggleButton ?? true,

    // TOC
    tocFloat: tenant?.settings?.toc?.float ?? true,
    tocTitle: tenant?.settings?.toc?.title || 'On This Page',
    tocBackToTop: tenant?.settings?.toc?.backToTop || 'Scroll to top',

    // Banner
    bannerEnabled: tenant?.settings?.banner?.enabled ?? false,
    bannerContent: tenant?.settings?.banner?.content || '',
    bannerDismissible: tenant?.settings?.banner?.dismissible ?? true,
    bannerStyle: tenant?.settings?.banner?.style || 'info',

    // Localization
    defaultLocale: tenant?.settings?.defaultLocale || 'en',
    supportedLocales: tenant?.settings?.supportedLocales?.join(', ') || 'en',

    // Repository
    docsRepositoryBase: tenant?.settings?.docsRepositoryBase || '',
    feedbackContent: tenant?.settings?.feedback?.content || 'Question? Give us feedback →',
    feedbackLabels: tenant?.settings?.feedback?.labels || 'feedback',

    // Social
    socialGithub: tenant?.settings?.social?.github || '',
    socialTwitter: tenant?.settings?.social?.twitter || '',
    socialDiscord: tenant?.settings?.social?.discord || '',
    socialWebsite: tenant?.settings?.social?.website || '',

    // Navigation
    navbarItems: Array.isArray(tenant?.settings?.navbarItems) ? tenant.settings.navbarItems : [],

    // Footer
    footerContent: tenant?.settings?.footer?.content || '',
    footerLinks: Array.isArray(tenant?.settings?.footer?.links) ? tenant.settings.footer.links : [],

    // External shortcuts
    customLinks: Array.isArray(tenant?.settings?.customLinks) ? tenant.settings.customLinks : []
  }), [tenant])

  const form = useForm({
    resolver: zodResolver(tenantSchema),
    defaultValues,
    mode: 'onBlur'
  })

  // Sections manage their own field arrays

  const onSubmitForm = useCallback(async (data) => {
    try {
      const submitData = {
        name: data.name,
        slug: data.slug,
        domain: data.domain || undefined,
        description: data.description || undefined,
        logo: data.logo || undefined,
        favicon: data.favicon || undefined,
        settings: {
          themeMode: data.themeMode,
          palette: data.palette,
          primaryColor: data.primaryColor,
          secondaryColor: data.secondaryColor,
          accentColor: data.accentColor,
          customCSS: data.customCSS || undefined,
          navbarStyle: data.navbarStyle,
          sidebar: {
            defaultMenuCollapseLevel: 2,
            toggleButton: data.sidebarToggleButton
          },
          editLink: data.editLink,
          docsRepositoryBase: data.docsRepositoryBase || undefined,
          feedback: {
            content: data.feedbackContent,
            labels: data.feedbackLabels
          },
          themeSwitchEnabled: data.themeSwitchEnabled,
          enableSearch: data.enableSearch,
          defaultLocale: data.defaultLocale,
          supportedLocales: data.supportedLocales.split(',').map(l => l.trim()).filter(Boolean),
          toc: {
            float: data.tocFloat,
            title: data.tocTitle,
            backToTop: data.tocBackToTop
          },
          banner: {
            enabled: data.bannerEnabled,
            content: data.bannerContent,
            dismissible: data.bannerDismissible,
            style: data.bannerStyle
          },
          navbarItems: Array.isArray(data.navbarItems) ? data.navbarItems : [],
          footer: {
            content: data.footerContent || '',
            links: Array.isArray(data.footerLinks) ? data.footerLinks : []
          },
          customLinks: Array.isArray(data.customLinks) ? data.customLinks : [],
          social: {
            github: data.socialGithub || undefined,
            twitter: data.socialTwitter || undefined,
            discord: data.socialDiscord || undefined,
            website: data.socialWebsite || undefined
          }
        },
        status: data.status
      }

      await onSubmit(submitData)
    } catch (error) {
      showError('Failed to save tenant', error)
    }
  }, [onSubmit, showError])

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmitForm)} className="space-y-6">

        <Tabs defaultValue="basic" className="space-y-6">
          <TabsList className="grid w-full grid-cols-8">
            <TabsTrigger value="basic" className="gap-2">
              <Building2 className="h-4 w-4" />
              Basic
            </TabsTrigger>
            <TabsTrigger value="theme" className="gap-2">
              <Palette className="h-4 w-4" />
              Theme
            </TabsTrigger>
            <TabsTrigger value="features" className="gap-2">
              <Settings className="h-4 w-4" />
              Features
            </TabsTrigger>
            <TabsTrigger value="navigation" className="gap-2">
              <Navigation className="h-4 w-4" />
              Navigation
            </TabsTrigger>
            <TabsTrigger value="footer" className="gap-2">
              Footer
            </TabsTrigger>
            <TabsTrigger value="social" className="gap-2">
              <Globe className="h-4 w-4" />
              Social
            </TabsTrigger>
            <TabsTrigger value="localization" className="gap-2">
              <Users className="h-4 w-4" />
              i18n
            </TabsTrigger>
            <TabsTrigger value="status" className="gap-2">
              <Shield className="h-4 w-4" />
              Status
            </TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <CompactInput
                    control={form.control}
                    name="name"
                    label="Organization Name"
                    placeholder="My Organization"
                    required
                  />
                  <CompactInput
                    control={form.control}
                    name="slug"
                    label="Slug"
                    placeholder="my-org"
                    required
                    transform={{
                      output: (value) => value.toLowerCase()
                    }}
                  />
                </div>

                <CompactInput
                  control={form.control}
                  name="domain"
                  label="Custom Domain"
                  placeholder="docs.myorg.com"
                  description="Optional custom domain for this tenant"
                />

                <CompactInput
                  control={form.control}
                  name="description"
                  label="Description"
                  placeholder="Brief description of the organization"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <CompactInput
                    control={form.control}
                    name="logo"
                    label="Logo URL"
                    placeholder="https://example.com/logo.png"
                  />
                  <CompactInput
                    control={form.control}
                    name="favicon"
                    label="Favicon URL"
                    placeholder="https://example.com/favicon.ico"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="theme" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Theme Configuration</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <CompactSelect
                    control={form.control}
                    name="themeMode"
                    label="Theme Mode"
                    items={[
                      { value: 'light', label: 'Light' },
                      { value: 'dark', label: 'Dark' },
                      { value: 'system', label: 'System' }
                    ]}
                  />
                  <CompactSelect
                    control={form.control}
                    name="palette"
                    label="Color Palette"
                    items={[
                      { value: 'slate', label: 'Slate' },
                      { value: 'blue', label: 'Blue' },
                      { value: 'indigo', label: 'Indigo' },
                      { value: 'emerald', label: 'Emerald' },
                      { value: 'rose', label: 'Rose' },
                      { value: 'amber', label: 'Amber' },
                      { value: 'violet', label: 'Violet' }
                    ]}
                  />
                </div>

                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <CompactInput
                    control={form.control}
                    name="primaryColor"
                    label="Primary Color"
                    type="color"
                  />
                  <CompactInput
                    control={form.control}
                    name="secondaryColor"
                    label="Secondary Color"
                    type="color"
                  />
                  <CompactInput
                    control={form.control}
                    name="accentColor"
                    label="Accent Color"
                    type="color"
                  />
                </div>

                <CompactSelect
                  control={form.control}
                  name="navbarStyle"
                  label="Navigation Style"
                  items={[
                    { value: 'solid', label: 'Solid' },
                    { value: 'translucent', label: 'Translucent' }
                  ]}
                />

                <CompactInput
                  control={form.control}
                  name="customCSS"
                  label="Custom CSS"
                  placeholder="/* Custom CSS rules */"
                  description="Additional CSS to customize the appearance"
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="features" className="space-y-6">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Core Features</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        {...form.register('editLink')}
                        className="rounded"
                      />
                      <label className="text-sm font-medium">Show Edit Links</label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        {...form.register('themeSwitchEnabled')}
                        className="rounded"
                      />
                      <label className="text-sm font-medium">Enable Theme Switch</label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        {...form.register('enableSearch')}
                        className="rounded"
                      />
                      <label className="text-sm font-medium">Enable Search</label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        {...form.register('sidebarToggleButton')}
                        className="rounded"
                      />
                      <label className="text-sm font-medium">Sidebar Toggle</label>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Table of Contents</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      {...form.register('tocFloat')}
                      className="rounded"
                    />
                    <label className="text-sm font-medium">Floating TOC</label>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <CompactInput
                      control={form.control}
                      name="tocTitle"
                      label="TOC Title"
                      placeholder="On This Page"
                    />
                    <CompactInput
                      control={form.control}
                      name="tocBackToTop"
                      label="Back to Top Text"
                      placeholder="Scroll to top"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Banner Configuration</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      {...form.register('bannerEnabled')}
                      className="rounded"
                    />
                    <label className="text-sm font-medium">Enable Banner</label>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <CompactSelect
                      control={form.control}
                      name="bannerStyle"
                      label="Banner Style"
                      items={[
                        { value: 'info', label: 'Info' },
                        { value: 'warning', label: 'Warning' },
                        { value: 'success', label: 'Success' },
                        { value: 'neutral', label: 'Neutral' }
                      ]}
                    />
                    <div className="flex items-center space-x-2 mt-6">
                      <input
                        type="checkbox"
                        {...form.register('bannerDismissible')}
                        className="rounded"
                      />
                      <label className="text-sm font-medium">Dismissible</label>
                    </div>
                  </div>
                  <CompactInput
                    control={form.control}
                    name="bannerContent"
                    label="Banner Content"
                    placeholder="Announcement or HTML/MDX"
                  />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="navigation" className="space-y-6">
            <NavigationSection form={form} />
          </TabsContent>

          <TabsContent value="footer" className="space-y-6">
            <FooterSection form={form} />
          </TabsContent>

          <TabsContent value="social" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Social Links</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <CompactInput
                    control={form.control}
                    name="socialGithub"
                    label="GitHub"
                    placeholder="https://github.com/username"
                  />
                  <CompactInput
                    control={form.control}
                    name="socialTwitter"
                    label="Twitter/X"
                    placeholder="https://twitter.com/username"
                  />
                  <CompactInput
                    control={form.control}
                    name="socialDiscord"
                    label="Discord"
                    placeholder="https://discord.gg/invite"
                  />
                  <CompactInput
                    control={form.control}
                    name="socialWebsite"
                    label="Website"
                    placeholder="https://example.com"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Repository & Feedback</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <CompactInput
                  control={form.control}
                  name="docsRepositoryBase"
                  label="Docs Repository Base"
                  placeholder="https://github.com/org/repo/tree/main"
                  description="Base URL for edit links"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <CompactInput
                    control={form.control}
                    name="feedbackContent"
                    label="Feedback Text"
                    placeholder="Question? Give us feedback →"
                  />
                  <CompactInput
                    control={form.control}
                    name="feedbackLabels"
                    label="Feedback Labels"
                    placeholder="feedback"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="localization" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Internationalization</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <CompactInput
                    control={form.control}
                    name="defaultLocale"
                    label="Default Locale"
                    placeholder="en"
                    description="Primary language for the documentation"
                  />
                  <CompactInput
                    control={form.control}
                    name="supportedLocales"
                    label="Supported Locales"
                    placeholder="en, fr, es"
                    description="Comma-separated list of supported languages"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="status" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Tenant Status</CardTitle>
              </CardHeader>
              <CardContent>
                <CompactSelect
                  control={form.control}
                  name="status"
                  label="Status"
                  items={[
                    { value: 'active', label: 'Active' },
                    { value: 'suspended', label: 'Suspended' },
                    { value: 'deleted', label: 'Deleted' }
                  ]}
                  description="Current status of this tenant"
                />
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
            {loading ? 'Saving...' : isEdit ? 'Update Tenant' : 'Create Tenant'}
          </Button>
        </div>
      </form>
    </Form>
  )
}

export default TenantForm