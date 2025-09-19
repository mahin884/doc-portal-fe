// lib/theme.ts

import { mockThemes } from "./mock-data"
import { fetchTenantBySlug } from '@/api/docApi'

  
  /**
   * Mock fetchThemeForTenant
   * @param tenantId stringa
   * @returns Promise<TenantTheme>
   */
export async function fetchThemeForTenant(tenantId) {
  const key = tenantId || 'default'
  try {
    // Prefer slug (subdomain) first, then id
    let res = await fetchTenantBySlug(key, { cache: 'no-store' })
    let tenant = res?.data || res
    console.log("res", JSON.stringify(res, null, 2))
    
    const s = tenant?.settings
    if (s) {
      const socialItems = []
      if (s.social?.github) socialItems.push({ href: s.social.github, title: 'GitHub', text: 'GitHub' })
      if (s.social?.twitter) socialItems.push({ href: s.social.twitter, title: 'Twitter', text: 'X' })
      if (s.social?.discord) socialItems.push({ href: s.social.discord, title: 'Discord', text: 'Discord' })
      if (s.social?.website) socialItems.push({ href: s.social.website, title: 'Website', text: 'Website' })
      const customLinks = Array.isArray(s.customLinks) ? s.customLinks.map(l => ({ href: l.href, title: l.title, text: l.text })) : []
      const navbarItems = Array.isArray(s.navbarItems) ? s.navbarItems : []

      // Convert hex color to HSL for Nextra Head color props
      function hexToHsl(hex) {
        if (!hex) return null
        const m = hex.trim().replace('#','')
        const bigint = parseInt(m.length === 3 ? m.split('').map(c=>c+c).join('') : m, 16)
        const r = (bigint >> 16) & 255
        const g = (bigint >> 8) & 255
        const b = bigint & 255
        const r1 = r/255, g1 = g/255, b1 = b/255
        const max = Math.max(r1,g1,b1), min = Math.min(r1,g1,b1)
        let h, s
        const l = (max+min)/2
        if (max === min) { h = 0; s = 0 } else {
          const d = max - min
          s = l > 0.5 ? d/(2 - max - min) : d/(max + min)
          switch(max){
            case r1: h = (g1 - b1)/d + (g1 < b1 ? 6 : 0); break
            case g1: h = (b1 - r1)/d + 2; break
            case b1: h = (r1 - g1)/d + 4; break
          }
          h /= 6
        }
        return { h: Math.round(h*360), s: Math.round(s*100), l: Math.round(l*100) }
      }

      const hsl = hexToHsl(s.primaryColor)

      return {
        // branding
        logoUrl: tenant.logo,

        // layout + nextra options
        search: s.enableSearch !== false,
        // Enable dark mode feature when theme switch is enabled; default mode is governed by themeMode
        darkMode: s.themeSwitchEnabled !== false,
        // Navbar project link (shows GitHub icon if present)
        projectLink: s.social?.github || s.docsRepositoryBase || undefined,
        sidebar: { defaultMenuCollapseLevel: s.sidebar?.defaultMenuCollapseLevel ?? 2, toggleButton: s.sidebar?.toggleButton ?? true },
        toc: { float: s.toc?.float ?? true, title: s.toc?.title ?? 'On This Page', backToTop: s.toc?.backToTop ?? 'Scroll to top' },
        editLink: s.editLink !== false,
        feedback: { content: s.feedback?.content || 'Question? Give us feedback →', labels: s.feedback?.labels || 'feedback' },
        docsRepositoryBase: s.docsRepositoryBase || undefined,
        themeSwitch: s.themeSwitchEnabled === false ? false : (s.themeSwitch || { light: 'Light', dark: 'Dark', system: 'System' }),
        // banner
        bannerContent: s.banner?.enabled ? s.banner?.content : undefined,
        bannerDismissible: s.banner?.dismissible !== false,
        bannerStyle: s.banner?.style || 'info',
        // navbar
        navbarStyle: s.navbarStyle || 'solid',
        navbarAlign: s.navbarAlign || 'left',
        // footer
        footerContent: s.footer?.content,
        footerLinks: Array.isArray(s.footer?.links) ? s.footer.links : [],
        customNavItems: [ ...navbarItems, ...socialItems, ...customLinks ],
        cssVars: {
          '--color-primary': s.primaryColor || '#3B82F6',
          '--color-secondary': s.secondaryColor || '#64748B',
          '--color-accent': s.accentColor || '#F59E0B'
        },
        // Head color for theme primary hue
        primaryColor: hsl?.h,
        primarySaturation: hsl?.s,
        primaryLightness: hsl?.l,
        // identifiers for downstream API calls
        tenantId: tenant?._id,
        tenantSlug: tenant?.slug || key
      }
    }
  } catch {}
  // Fallback to default mock when backend not ready
  return mockThemes[key] ?? mockThemes['default']
}
  
