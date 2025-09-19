# Remote MDX Search Implementation with Pagefind

## Overview

This documentation explains how we've implemented search functionality for remote MDX content (from database/API) using Pagefind with Nextra v4.

## Architecture

### 1. **Build-Time Index Generation**
Instead of indexing static MDX files, we generate HTML files from remote content at build time for Pagefind to index.

```
Build Process:
1. Next.js builds the app
2. postbuild script runs:
   a. generate-search-index.js fetches all remote docs
   b. Creates HTML files in .next/server/app/_search-index/
   c. Pagefind indexes these HTML files
   d. Outputs search index to public/_pagefind/
```

### 2. **Key Components**

#### `scripts/generate-search-index.js`
- Fetches all documents from your API/database
- Converts MDX content to searchable HTML
- Organizes by tenant and locale
- Adds metadata for filtering

#### `package.json` postbuild script
```json
"postbuild": "node scripts/generate-search-index.js && pagefind --site .next/server/app --output-path public/_pagefind"
```

#### Search Index Structure
```
.next/server/app/_search-index/
├── default/
│   ├── en/
│   │   ├── getting-started-introduction.html
│   │   └── api-openapi-viewer.html
│   ├── es/
│   └── fr/
├── clientA/
│   └── ...
└── clientB/
    └── ...
```

## How It Works

### 1. **Remote Content Fetching**
The `getAllDocs()` function in `lib/docs.js` fetches all documents for each tenant:

```javascript
export async function getAllDocs(tenantId) {
  // In production, this would call your API
  const response = await fetch(`${API_URL}/docs?tenant=${tenantId}`);
  return response.json();
}
```

### 2. **HTML Generation for Search**
Each document is converted to HTML with search metadata:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta data-pagefind-meta="tenant" content="clientA">
  <meta data-pagefind-filter="locale" content="en">
  <title>Document Title</title>
</head>
<body>
  <h1>Document Title</h1>
  <!-- Clean content without MDX syntax -->
</body>
</html>
```

### 3. **Multi-Tenant Support**
Search indexes are generated for each tenant with metadata filters:
- `data-pagefind-meta="tenant"` - For tenant-specific search
- `data-pagefind-filter="locale"` - For language filtering

### 4. **Search UI Integration**
The search component in Nextra automatically uses the generated index from `public/_pagefind/`.

## Configuration

### Enable Search in `next.config.mjs`
```javascript
const withNextra = nextra({
  search: {
    codeblocks: true // Include code blocks in search
  }
});
```

### Layout Configuration
```javascript
// app/layout.js
<Layout
  search={theme.search !== false} // Enable/disable per tenant
  // ... other props
>
```

### Per-Tenant Search Settings
```javascript
// lib/theme.js
const themes = {
  default: {
    search: true, // Enable search
    searchPlaceholder: 'Search docs...'
  },
  clientA: {
    search: true // Can customize per tenant
  },
  clientB: {
    search: false // Disable for private docs
  }
}
```

## Production Considerations

### 1. **API Integration**
Replace the mock data in `generate-search-index.js` with actual API calls:

```javascript
async function getAllDocs(tenantId) {
  const response = await fetch(`${process.env.API_URL}/api/docs`, {
    headers: {
      'X-Tenant-ID': tenantId,
      'Authorization': `Bearer ${process.env.API_KEY}`
    }
  });
  return response.json();
}
```

### 2. **Incremental Updates**
For large documentation sets, consider:
- Caching unchanged documents
- Incremental index updates
- Parallel processing

### 3. **Search Filters**
Enhance search with custom filters:

```javascript
// Add to HTML generation
<meta data-pagefind-filter="category" content="${doc.category}">
<meta data-pagefind-filter="version" content="${doc.version}">
```

### 4. **Search Analytics**
Track search queries for insights:

```javascript
// Custom search component
export function SearchWithAnalytics() {
  return (
    <Search
      onSearch={(query) => {
        analytics.track('search', { 
          query,
          tenant: tenantId,
          locale 
        });
      }}
    />
  );
}
```

## Troubleshooting

### Search Not Appearing
1. Check if `_pagefind/` directory exists in `public/`
2. Verify search is enabled in `next.config.mjs`
3. Check browser console for errors

### Missing Results
1. Verify HTML files are generated in `.next/server/app/_search-index/`
2. Check if content is properly cleaned (no MDX syntax)
3. Ensure Pagefind is indexing the correct directory

### Multi-Language Issues
1. Ensure all locales have `lang` attribute in HTML
2. Check if translations exist for all documents
3. Verify locale metadata is correctly set

## Performance Tips

1. **Build Time**: Generate search index in parallel for multiple tenants
2. **Index Size**: Exclude unnecessary content (e.g., code blocks if not needed)
3. **Caching**: Cache the search index with CDN
4. **Lazy Loading**: Pagefind loads search index on-demand

## Next Steps

1. **Enhance Filtering**: Add more metadata for advanced filtering
2. **Search UI**: Customize the search interface per tenant
3. **Analytics**: Implement search analytics dashboard
4. **API Integration**: Connect to your production API
5. **CI/CD**: Automate index generation in your build pipeline

## References

- [Nextra Search Documentation](https://nextra.site/docs/guide/search)
- [Pagefind Documentation](https://pagefind.app/)
- [Search Component API](https://nextra.site/docs/built-ins/search)
