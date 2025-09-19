// middleware.ts
import { NextRequest, NextResponse } from 'next/server'

export function middleware(req) {
  const url = req.nextUrl
  const host = req.headers.get('host') ?? ''          // e.g. tenant1.localhost:3000
  const hostname = host.split(':')[0]                 // drop port

  let tenantId = 'default'
  // *.localhost works for loopback per RFC 6761
  // e.g. acme.localhost, foo.localhost
  if (hostname.endsWith('.localhost')) {
    const sub = hostname.slice(0, -'.localhost'.length)
    if (sub) tenantId = sub
  } else {
    // production: acme.example.com
    const parts = hostname.split('.')
    if (parts.length > 2) tenantId = parts[0]
  }

  const res = NextResponse.next()
  // (Don’t set cookie domain on localhost; omit domain entirely)
  res.cookies.set('tenantId', tenantId, { path: '/' })
  return res
}
