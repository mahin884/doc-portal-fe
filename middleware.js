// middleware.ts
import { NextRequest, NextResponse } from 'next/server'

export function middleware(req) {
  const url = req.nextUrl
  const host = req.headers.get('host') ?? ''          // e.g. tenant1.localhost:3000
  const hostname = host.split(':')[0]                 // drop port
  const baseHost = process.env.BASE_HOST || ''

  let tenantId = 'default'
  // *.localhost works for loopback per RFC 6761
  // e.g. acme.localhost, foo.localhost
  if (hostname.endsWith('.localhost')) {
    const sub = hostname.slice(0, -'.localhost'.length)
    if (sub) tenantId = sub
  } else {
    // production handling with explicit base host when provided
    if (baseHost && hostname === baseHost) {
      tenantId = 'default'
    } else if (baseHost && hostname.endsWith(`.${baseHost}`)) {
      const beforeBase = hostname.slice(0, -(baseHost.length + 1))
      tenantId = beforeBase.split('.')[0] || 'default'
    } else {
      // fallback: treat first label as tenant when there are 3+ labels
      const parts = hostname.split('.')
      if (parts.length > 2) tenantId = parts[0]
    }
  }

  const res = NextResponse.next()
  // (Don’t set cookie domain on localhost; omit domain entirely)
  const cookieOptions = { path: '/' }
  if (baseHost && (hostname === baseHost || hostname.endsWith(`.${baseHost}`))) {
    cookieOptions.domain = `.${baseHost}`
  }
  res.cookies.set('tenantId', tenantId, cookieOptions)
  return res
}
