"use client"

import { useMemo, useState } from 'react'
import { Callout, Tabs } from 'nextra/components'

export default function TryRequest({ method = "get", url = "", children }) {
  const [requestMethod, setRequestMethod] = useState(String(method || '').toUpperCase())
  const [requestUrl, setRequestUrl] = useState(url || '')
  const [headersText, setHeadersText] = useState('')
  const [bodyText, setBodyText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [response, setResponse] = useState(null)

  const isBodyAllowed = useMemo(() => {
    const m = (requestMethod || '').toUpperCase()
    return m !== 'GET' && m !== 'HEAD'
  }, [requestMethod])

  function parseJsonSafely(text) {
    if (!text || !text.trim()) return undefined
    try {
      return JSON.parse(text)
    } catch (e) {
      throw new Error('Invalid JSON')
    }
  }

  async function handleSend() {
    setError("")
    setResponse(null)
    let headers
    let body
    try {
      headers = parseJsonSafely(headersText)
      body = isBodyAllowed ? parseJsonSafely(bodyText) : undefined
    } catch (e) {
      setError(e.message)
      return
    }

    setLoading(true)
    const start = performance.now()
    // Simulate a network delay and mock response
    await new Promise((r) => setTimeout(r, 300))
    const timeMs = Math.round(performance.now() - start)
    setResponse({
      status: 200,
      timeMs,
      data: {
        note: 'Mock response (no network request made)',
        method: requestMethod,
        url: requestUrl,
        headers: headers ?? null,
        body: body ?? null,
      },
    })
    setLoading(false)
  }

  const styles = {
    card: {
      border: '1px solid #E5E7EB',
      borderRadius: 10,
      padding: 16,
      background: '#FFFFFF',
      margin: '16px 0'
    },
    row: { display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 },
    select: { padding: '6px 8px', border: '1px solid #E5E7EB', borderRadius: 6 },
    input: { flex: 1, padding: '6px 8px', border: '1px solid #E5E7EB', borderRadius: 6 },
    button: {
      padding: '8px 12px',
      borderRadius: 6,
      background: 'linear-gradient(180deg, #111827 0%, #0b1220 100%)',
      color: '#FFFFFF',
      cursor: 'pointer',
      border: '1px solid #0b1220'
    },
    grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
    label: { display: 'block', fontSize: 12, color: '#6B7280', marginBottom: 4 },
    textarea: {
      width: '100%',
      padding: 8,
      border: '1px solid #E5E7EB',
      borderRadius: 6,
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
      fontSize: 12
    },
    code: {
      margin: 0,
      padding: 12,
      background: '#0b1021',
      color: '#E5E7EB',
      borderRadius: 8,
      overflowX: 'auto'
    },
    error: { marginTop: 12, color: '#B91C1C', fontSize: 14 }
  }

  return (
    <div style={styles.card}>
      <div style={styles.row}>
        <select
          value={requestMethod}
          onChange={(e) => setRequestMethod(e.target.value)}
          style={styles.select}
        >
          {['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD'].map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <input
          type="text"
          value={requestUrl}
          onChange={(e) => setRequestUrl(e.target.value)}
          placeholder="/api/example"
          style={styles.input}
        />
        <button
          onClick={handleSend}
          disabled={loading || !requestUrl}
          style={{ ...styles.button, opacity: loading || !requestUrl ? 0.6 : 1, cursor: (loading || !requestUrl) ? 'not-allowed' : 'pointer' }}
        >
          {loading ? 'Sending…' : 'Send'}
        </button>
      </div>

      <div style={styles.grid}>
        <div>
          <label style={styles.label}>Headers (JSON)</label>
          <textarea
            value={headersText}
            onChange={(e) => setHeadersText(e.target.value)}
            placeholder='{"X-Example":"123"}'
            rows={6}
            style={styles.textarea}
          />
        </div>
        <div>
          <label style={styles.label}>Body (JSON)</label>
          <textarea
            value={bodyText}
            onChange={(e) => setBodyText(e.target.value)}
            placeholder='{"name":"Jane"}'
            rows={6}
            disabled={!isBodyAllowed}
            style={{ ...styles.textarea, background: isBodyAllowed ? '#FFFFFF' : '#F9FAFB' }}
          />
        </div>
      </div>

      {children ? (
        <div style={{ marginTop: 8, color: '#6B7280', fontSize: 14 }}>
          {children}
        </div>
      ) : null}

      {error ? (
        <div style={styles.error}>Error: {error}</div>
      ) : null}

      {response ? (
        <div style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontWeight: 600 }}>Response</span>
            <span style={{ color: '#059669' }}>{response.status}</span>
            <span style={{ color: '#6B7280' }}>{response.timeMs} ms</span>
          </div>
          <pre style={styles.code}>{JSON.stringify(response.data, null, 2)}</pre>
        </div>
      ) : null}
    </div>
  )
}