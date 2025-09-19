export const jsxComponentDescriptors = [
  {
    name: 'OpenApi',
    kind: 'flow',
    source: '@/components/platform/OpenApiViewer',
    props: [
      { name: 'specName', type: 'string' },
      { name: 'version', type: 'string' },
      { name: 'tenantId', type: 'string' },
      { name: 'specId', type: 'string' }
    ],
    hasChildren: false
  },
  {
    name: 'Try',
    kind: 'flow',
    source: '@/components/platform/TryRequest',
    props: [
      { name: 'method', type: 'string' },
      { name: 'url', type: 'string' }
    ],
    hasChildren: true
  },
  {
    name: 'Callout',
    kind: 'flow',
    source: 'nextra/components',
    props: [{ name: 'type', type: 'string' }],
    hasChildren: true
  }
]


