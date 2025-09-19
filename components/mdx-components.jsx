// mdx-components.tsx
import { useMDXComponents as getThemeComponents } from 'nextra-theme-docs' // or your custom theme
import OpenApiViewer from '@/components/platform/OpenApiViewer'
import TryRequest from '@/components/platform/TryRequest'

// Pull in the default MDX components supplied by Nextra
const themeComponents = getThemeComponents()

// Merge in your own components
export function useMDXComponents(components) {
  return {
    ...themeComponents,
    // Map custom MDX tags to React components
    OpenApi: ({ specName, version, tenantId, specId }) => (
      <OpenApiViewer
        specName={specName}
        version={version}
        tenantId={tenantId}
        specId={specId}
      />
    ),
    Try: ({ method, url, children }) => <TryRequest method={method} url={url}>{children}</TryRequest>,
    ...components,
  }
}
