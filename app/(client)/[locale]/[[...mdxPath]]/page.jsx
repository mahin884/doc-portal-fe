// app/(client)/[locale]/[[...mdxPath]]/page.jsx
import { cookies } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { compileMdx } from 'nextra/compile'
import { evaluate } from 'nextra/evaluate'
import { useMDXComponents } from '@/components/mdx-components'
import { generateStaticParamsFor } from 'nextra/pages'
import { getDoc, getLandingSlugForTenant, getPageMapForTenant } from '@/lib/docs'

export const generateStaticParams = generateStaticParamsFor('mdxPath', 'locale')

export const dynamic = 'force-dynamic'

export default async function Page({ params }) {
  const { locale, mdxPath } = await params
  if (!mdxPath || mdxPath.length === 0) {
    const cookieStore = await cookies()
    const tenantId = cookieStore.get('tenantId')?.value ?? 'default'
    // Resolve landing from backend page map
    const landing = await getLandingSlugForTenant(tenantId, locale)
    if (landing) {
      redirect(`/${locale}/${landing}`)
    }
    try {
      const pm = await getPageMapForTenant(tenantId, locale)
      console.error('No landing page resolved from page-map', { tenantId, locale, pageMapSample: Array.isArray(pm) ? pm.slice(0, 3) : pm })
      return (
        <div style={{ padding: 24 }}>
          <h1 style={{ fontSize: 20, fontWeight: 600 }}>No documents found</h1>
          <p style={{ color: '#6B7280' }}>We could not resolve a landing page from the page map for this tenant and locale.</p>
        </div>
      )
    } catch (e) {
      console.error('Failed to load page-map for landing', { tenantId, locale, error: e?.message })
      return (
        <div style={{ padding: 24 }}>
          <h1 style={{ fontSize: 20, fontWeight: 600 }}>Error loading documentation</h1>
          <p style={{ color: '#6B7280' }}>Unable to load the page map from the backend.</p>
        </div>
      )
    }
  }
  const slug = mdxPath.join('/')
  const cookieStore = await cookies()
  const tenantId = cookieStore.get('tenantId')?.value ?? 'default'
  const doc = await getDoc(tenantId, locale, slug)
  if (!doc) notFound()

  const { wrapper: Wrapper, ...components } = useMDXComponents({})
  const compiled = await compileMdx(doc.content, { filePath: slug })
  const { default: MDXContent, toc, metadata } = evaluate(compiled, components)

  return (
    <Wrapper toc={toc} metadata={metadata} sourceCode={doc.content}>
      <MDXContent />
    </Wrapper>
  )
}


