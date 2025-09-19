import { headers, cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { getLocalesForTenant, getPageMapForTenant } from '@/lib/docs'

function getOrigin() {
  const h = headers()
  const host = h.get('x-forwarded-host') || h.get('host') || 'localhost:3000'
  const proto = h.get('x-forwarded-proto') || (host.startsWith('localhost') ? 'http' : 'https')
  return `${proto}://${host}`
}

function flattenRoutes(nodes) {
  const out = []
  const stack = Array.isArray(nodes) ? [...nodes] : []
  while (stack.length) {
    const n = stack.shift()
    if (!n) continue
    if (n.route) out.push(n.route)
    if (Array.isArray(n.children) && n.children.length) stack.push(...n.children)
  }
  return Array.from(new Set(out))
}

export async function GET() {
  try {
    const cookieStore = await cookies()
    const tenantId = cookieStore.get('tenantId')?.value || 'default'
    const origin = getOrigin()

    // Discover locales for this tenant
    const locales = (await getLocalesForTenant(tenantId))
      .map(l => typeof l === 'string' ? l : l?.code)
      .filter(Boolean)
    const useLocales = locales.length ? locales : ['en']

    // Build URL index across locales
    const lines = []
    lines.push('# llms.txt generated for multi-tenant docs')
    lines.push(`tenant: ${tenantId}`)
    lines.push(`host: ${origin}`)
    lines.push('policy: allowed')
    lines.push('contact: docs@your-company.example')
    lines.push('license: CC-BY-4.0 (unless otherwise specified)')
    lines.push('')
    lines.push('# Index of documentation pages')

    for (const locale of useLocales) {
      const pageMap = await getPageMapForTenant(tenantId, locale)
      const routes = flattenRoutes(pageMap)
      if (!routes.length) continue
      lines.push('')
      lines.push(`## locale: ${locale}`)
      for (const route of routes) {
        // Ensure absolute URL
        const url = route.startsWith('http') ? route : `${origin}${route}`
        lines.push(`- ${url}`)
      }
    }

    const body = lines.join('\n') + '\n'
    return new NextResponse(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
  } catch (e) {
    const body = `# llms.txt generation error\nerror: ${e?.message || 'unknown'}`
    return new NextResponse(body, { headers: { 'content-type': 'text/plain; charset=utf-8' }, status: 500 })
  }
}


