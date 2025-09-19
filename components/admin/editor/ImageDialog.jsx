'use client'

import React, { useState } from 'react'
import Modal from '@/components/uix/modal'
import { Input, Button } from '@/components/uix'

const ImageDialog = ({ open, onClose, onInsert, onUpload }) => {
  const [file, setFile] = useState(null)
  const [url, setUrl] = useState('')
  const [alt, setAlt] = useState('')
  const [title, setTitle] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async () => {
    try {
      setSaving(true)
      setError('')
      let finalUrl = url
      if (!finalUrl && file) {
        if (typeof onUpload === 'function') {
          finalUrl = await onUpload(file)
        } else {
          finalUrl = URL.createObjectURL(file)
        }
      }
      if (!finalUrl) {
        setError('Provide a URL or choose a file')
        setSaving(false)
        return
      }
      onInsert?.({ url: finalUrl, alt: alt || undefined, title: title || undefined })
      onClose?.()
      setSaving(false)
      setFile(null); setUrl(''); setAlt(''); setTitle('')
    } catch (e) {
      setError(e.message || 'Failed to upload image')
      setSaving(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose}>
      <Modal.Header onClose={onClose}>
        <Modal.Title>Upload an image</Modal.Title>
      </Modal.Header>
      <Modal.Content>
        <div className="space-y-3">
          <div>
            <label className="text-sm text-gray-600">Choose File</label>
            <input type="file" accept="image/*" className="mt-1" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </div>
          <Input label="Or add an image from a URL:" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" />
          <Input label="Alt:" value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Description for accessibility" />
          <Input label="Title:" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Optional caption/title" />
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
        </div>
      </Modal.Content>
      <Modal.Footer>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave} loading={saving}>Save</Button>
      </Modal.Footer>
    </Modal>
  )
}

export default ImageDialog


