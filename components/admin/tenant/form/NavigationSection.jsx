'use client'

import React from 'react'
import { useFieldArray } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CompactInput } from '@/components/custom/form-utils/compact-forms'
import { Trash2, Plus } from 'lucide-react'

const NavigationSection = ({ form }) => {
  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'navbarItems' })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Navbar Items</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        {fields.length === 0 && (
          <div className="text-sm text-muted-foreground">No items yet. Add your first link.</div>
        )}
        {fields.map((field, index) => (
          <div key={field.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-4">
              <CompactInput
                control={form.control}
                name={`navbarItems.${index}.href`}
                label="Href"
                placeholder="/docs or https://example.com"
                required
              />
            </div>
            <div className="md:col-span-3">
              <CompactInput
                control={form.control}
                name={`navbarItems.${index}.text`}
                label="Text"
                placeholder="Button label"
              />
            </div>
            <div className="md:col-span-3">
              <CompactInput
                control={form.control}
                name={`navbarItems.${index}.title`}
                label="Title"
                placeholder="Tooltip/Title"
              />
            </div>
            <div className="md:col-span-2 flex gap-2">
              <Button type="button" variant="destructive" onClick={() => remove(index)} className="inline-flex items-center gap-1">
                <Trash2 className="h-4 w-4" /> Remove
              </Button>
            </div>
          </div>
        ))}
        <div>
          <Button type="button" variant="outline" onClick={() => append({ href: '', title: '', text: '' })} className="inline-flex items-center gap-1">
            <Plus className="h-4 w-4" /> Add Item
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default NavigationSection


