import { headers } from 'next/headers'
import { NextResponse } from 'next/server'

function getOrigin() {
  const h = headers()
  const host = h.get('x-forwarded-host') || h.get('host') || 'localhost:3000'
  const proto = h.get('x-forwarded-proto') || (host.startsWith('localhost') ? 'http' : 'https')
  return `${proto}://${host}`
}

export async function GET() {
  const origin = getOrigin()
  const body = [
    'User-agent: *',
    'Allow: /',
    `Sitemap: ${origin}/sitemap.xml`,
    `LLMs: ${origin}/llms.txt`,
    ''
  ].join('\n')
  return new NextResponse(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}


