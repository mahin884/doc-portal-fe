import { useCallback, useEffect } from 'react'
import { looksLikeMarkdown } from '@/components/admin/editor/utils/markdownDetect'
import { normalizeMarkdownForMDX } from '@/components/admin/editor/utils/markdownNormalize'

export function useMarkdownPaste({ editorRef, containerRef, onChange }) {
  const handlePaste = useCallback((event) => {
    try {
      const text = event.clipboardData?.getData('text/plain')
      if (!text || !looksLikeMarkdown(text)) return
      event.preventDefault()
      event.stopPropagation()
      const normalized = normalizeMarkdownForMDX(text)
      editorRef.current?.setMarkdown?.(normalized)
      if (typeof onChange === 'function') onChange(normalized)
    } catch {}
  }, [editorRef, onChange])

  useEffect(() => {
    const container = containerRef?.current
    if (!container) return
    const editable = container.querySelector('[contenteditable="true"]')
    if (!editable) return
    editable.addEventListener('paste', handlePaste, { capture: true })
    return () => editable.removeEventListener('paste', handlePaste, { capture: true })
  }, [containerRef, handlePaste])

  return { handlePaste }
}


