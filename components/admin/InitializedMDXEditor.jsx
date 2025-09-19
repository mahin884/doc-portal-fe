'use client'

import React, { useEffect, useMemo, useRef } from 'react'
import '@mdxeditor/editor/style.css'
import { MDXEditor } from '@mdxeditor/editor'
import { buildMDXPlugins } from '@/components/admin/editor/buildPlugins'
import { useMarkdownPaste } from '@/components/admin/editor/hooks/useMarkdownPaste'


export default function InitializedMDXEditor({ tenantId, markdown = '', onChange = () => {}, className = '', contentEditableClassName = '', onImageUpload, ...rest }) {

  const editorRef = useRef(null)
  const containerRef = useRef(null)

  useMarkdownPaste({ editorRef, containerRef, onChange })

  const plugins = useMemo(() => buildMDXPlugins({ tenantId, onImageUpload }), [tenantId, onImageUpload])


  return (
    <div className={`flex flex-col gap-2 ${className}`} ref={containerRef}>
      {/* Removed external insert row to avoid Realm context issues. Custom insert buttons are now in the toolbar. */}

      <div className="rounded-md border">
        <MDXEditor
          plugins={plugins}
          markdown={markdown}
          onChange={onChange}
          contentEditableClassName={`min-h-96 p-4 outline-none mdx-prose ${contentEditableClassName}`}
          ref={editorRef}
          {...rest}
        />
      </div>
      {/* Keep ImageDialog import available for future customization; using built-in InsertImage by default */}
      {useEffect(() => {
        if (editorRef.current && typeof markdown === 'string') {
          try { editorRef.current.setMarkdown?.(markdown) } catch {}
        }
      }, [markdown])}
    </div>
  )
}
