'use client'

import React from 'react'
import { useFieldArray } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CompactInput } from '@/components/custom/form-utils/compact-forms'
import { Separator } from '@/components/ui/separator'
import { Trash2, Plus } from 'lucide-react'

const FooterSection = ({ form }) => {
  const footerLinks = useFieldArray({ control: form.control, name: 'footerLinks' })
  const customLinks = useFieldArray({ control: form.control, name: 'customLinks' })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Footer & Shortcuts</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-6">
        <CompactInput
          control={form.control}
          name="footerContent"
          label="Footer Content"
          placeholder="© 2025 Your Company"
        />

        <Separator />

        <div className="grid gap-3">
          <div className="font-medium">Footer Links</div>
          {footerLinks.fields.length === 0 && (
            <div className="text-sm text-muted-foreground">No footer links yet.</div>
          )}
          {footerLinks.fields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-1 md:grid-cols-10 gap-3 items-end">
              <div className="md:col-span-6">
                <CompactInput
                  control={form.control}
                  name={`footerLinks.${index}.href`}
                  label="Href"
                  placeholder="https://example.com"
                  required
                />
              </div>
              <div className="md:col-span-3">
                <CompactInput
                  control={form.control}
                  name={`footerLinks.${index}.title`}
                  label="Title"
                  placeholder="Link title"
                  required
                />
              </div>
              <div className="md:col-span-1">
                <Button type="button" variant="destructive" onClick={() => footerLinks.remove(index)} className="inline-flex items-center gap-1">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
          <div>
            <Button type="button" variant="outline" onClick={() => footerLinks.append({ href: '', title: '' })} className="inline-flex items-center gap-1">
              <Plus className="h-4 w-4" /> Add Footer Link
            </Button>
          </div>
        </div>

        <Separator />

        <div className="grid gap-3">
          <div className="font-medium">External Shortcuts</div>
          {customLinks.fields.length === 0 && (
            <div className="text-sm text-muted-foreground">No shortcuts yet.</div>
          )}
          {customLinks.fields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-5">
                <CompactInput
                  control={form.control}
                  name={`customLinks.${index}.href`}
                  label="Href"
                  placeholder="https://example.com"
                  required
                />
              </div>
              <div className="md:col-span-3">
                <CompactInput
                  control={form.control}
                  name={`customLinks.${index}.text`}
                  label="Text"
                  placeholder="Button label"
                />
              </div>
              <div className="md:col-span-3">
                <CompactInput
                  control={form.control}
                  name={`customLinks.${index}.title`}
                  label="Title"
                  placeholder="Tooltip/Title"
                />
              </div>
              <div className="md:col-span-1">
                <Button type="button" variant="destructive" onClick={() => customLinks.remove(index)} className="inline-flex items-center gap-1">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
          <div>
            <Button type="button" variant="outline" onClick={() => customLinks.append({ href: '', title: '', text: '' })} className="inline-flex items-center gap-1">
              <Plus className="h-4 w-4" /> Add Shortcut
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default FooterSection


