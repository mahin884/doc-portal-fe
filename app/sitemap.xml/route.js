import { headers, cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { getLocalesForTenant, getPageMapForTenant } from '@/lib/docs'

function getOrigin() {
  const h = headers()
  const host = h.get('x-forwarded-host') || h.get('host') || 'localhost:3000'
  const proto = h.get('x-forwarded-proto') || (host.startsWith('localhost') ? 'http' : 'https')
  return `${proto}://${host}`
}

function flatten(nodes) {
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

    const locales = (await getLocalesForTenant(tenantId))
      .map(l => typeof l === 'string' ? l : l?.code)
      .filter(Boolean)
    const useLocales = locales.length ? locales : ['en']

    const urls = []
    for (const locale of useLocales) {
      const pageMap = await getPageMapForTenant(tenantId, locale)
      const routes = flatten(pageMap)
      for (const route of routes) {
        const loc = route.startsWith('http') ? route : `${origin}${route}`
        urls.push(`<url><loc>${loc}</loc></url>`) // optional: lastmod, changefreq, priority
      }
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      urls.join('\n') +
      `\n</urlset>`

    return new NextResponse(xml, { headers: { 'content-type': 'application/xml; charset=utf-8' } })
  } catch (e) {
    const xml = `<?xml version="1.0" encoding="UTF-8"?><error>${(e?.message || 'unknown')}</error>`
    return new NextResponse(xml, { headers: { 'content-type': 'application/xml; charset=utf-8' }, status: 500 })
  }
}


