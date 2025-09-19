# Search Scalability Guide for Multi-Tenant Documentation

## Current Architecture Limitations

### Build-Time Generation Issues
With the current setup, search indexes are generated at **build time**, which means:
- ❌ **Requires redeploy** for content updates
- ❌ **Build time increases** with more tenants/docs
- ❌ **Not suitable** for 100+ tenants or 10,000+ documents

## Scalability Solutions

### 1. **For 10-50 Tenants (1,000-5,000 docs)**

Use **Incremental Static Regeneration (ISR)**:

```javascript
// app/[locale]/[[...mdxPath]]/page.jsx
export const revalidate = 3600; // Revalidate every hour

// Or use on-demand revalidation
export async function POST(request) {
  const { tenantId, slug } = await request.json();
  await revalidatePath(`/${locale}/${slug}`);
  
  // Trigger search index update
  await updateSearchIndex(tenantId, slug);
}
```

**Search Index Updates:**
```javascript
// scripts/incremental-search-update.js
async function updateSearchIndex(tenantId, slug) {
  const doc = await getDoc(tenantId, 'en', slug);
  // Update only this document in the search index
  await updatePagefindDocument(doc);
}
```

### 2. **For 50-500 Tenants (5,000-50,000 docs)**

Use **Algolia** or **Meilisearch**:

```javascript
// lib/search-service.js
import algoliasearch from 'algoliasearch';

const client = algoliasearch('APP_ID', 'API_KEY');

export async function indexDocument(doc, tenantId) {
  const index = client.initIndex(`docs_${tenantId}`);
  
  await index.saveObject({
    objectID: doc.slug,
    title: doc.title,
    content: doc.content,
    tenant: tenantId,
    locale: doc.locale,
    _tags: [tenantId, doc.locale]
  });
}

// Real-time updates when content changes
export async function onDocumentUpdate(doc, tenantId) {
  await indexDocument(doc, tenantId);
  // No rebuild needed!
}
```

**Update Layout for Algolia:**
```javascript
// app/layout.js
import { InstantSearch } from 'react-instantsearch';

// Use Algolia search instead of Pagefind
const searchConfig = {
  provider: 'algolia',
  appId: process.env.NEXT_PUBLIC_ALGOLIA_APP_ID,
  apiKey: process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY,
  indexName: `docs_${tenantId}`
};

<Layout
  search={<AlgoliaSearch config={searchConfig} />}
  // ... other props
>
```

### 3. **For 500+ Tenants (50,000+ docs)**

Use **Elasticsearch** with **Edge Caching**:

```javascript
// lib/elasticsearch-client.js
import { Client } from '@elastic/elasticsearch';

const client = new Client({
  node: process.env.ELASTICSEARCH_URL,
  auth: {
    apiKey: process.env.ELASTICSEARCH_API_KEY
  }
});

export async function searchDocuments(query, tenantId, locale) {
  const result = await client.search({
    index: 'documentation',
    query: {
      bool: {
        must: [
          { match: { content: query } },
          { term: { tenantId } },
          { term: { locale } }
        ]
      }
    }
  });
  
  return result.hits.hits;
}
```

## Implementation Strategies

### Strategy 1: **Hybrid Approach** (Recommended)

Combine static generation with dynamic search:

```javascript
// Build time: Generate pages statically
// Runtime: Use external search service

// next.config.mjs
export default {
  experimental: {
    // Use ISR for content pages
    isrMemoryCacheSize: 100, // MB
  }
};

// Search is handled by external service
// No need to rebuild for search updates
```

### Strategy 2: **Tenant-Based Sharding**

Split search indexes by tenant size:

```javascript
// lib/search-strategy.js
export function getSearchStrategy(tenantId) {
  const tenantSize = getTenantDocCount(tenantId);
  
  if (tenantSize < 100) {
    return 'pagefind'; // Use static search
  } else if (tenantSize < 1000) {
    return 'meilisearch'; // Use self-hosted search
  } else {
    return 'algolia'; // Use managed service
  }
}
```

### Strategy 3: **Progressive Enhancement**

Start simple, scale as needed:

```javascript
// Phase 1: Static search (current implementation)
// Phase 2: Add webhook for incremental updates
// Phase 3: Migrate to Algolia for large tenants
// Phase 4: Full Elasticsearch for enterprise

export async function getSearchProvider(tenantId) {
  const config = await getTenantConfig(tenantId);
  
  switch (config.tier) {
    case 'starter':
      return 'static'; // Pagefind
    case 'growth':
      return 'algolia'; // Algolia
    case 'enterprise':
      return 'elasticsearch'; // Elasticsearch
  }
}
```

## Performance Optimizations

### 1. **Build-Time Optimizations**

```javascript
// scripts/parallel-index-generation.js
import { Worker } from 'worker_threads';
import os from 'os';

async function generateSearchIndexesParallel() {
  const tenants = await getAllTenants();
  const numWorkers = os.cpus().length;
  
  // Split tenants across workers
  const chunks = chunkArray(tenants, numWorkers);
  
  await Promise.all(
    chunks.map(chunk => 
      new Worker('./index-worker.js', { 
        workerData: { tenants: chunk } 
      })
    )
  );
}
```

### 2. **Caching Strategy**

```javascript
// lib/search-cache.js
import { Redis } from 'ioredis';

const redis = new Redis();

export async function cachedSearch(query, tenantId, locale) {
  const cacheKey = `search:${tenantId}:${locale}:${query}`;
  
  // Check cache
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);
  
  // Perform search
  const results = await performSearch(query, tenantId, locale);
  
  // Cache for 1 hour
  await redis.setex(cacheKey, 3600, JSON.stringify(results));
  
  return results;
}
```

### 3. **CDN Integration**

```nginx
# CDN configuration for search indexes
location /_pagefind/ {
  expires 1h;
  add_header Cache-Control "public, immutable";
  add_header CDN-Cache-Control "max-age=3600";
}
```

## Migration Path

### From Current Setup to Scale

1. **Immediate (No changes needed):**
   - Works fine for < 10 tenants, < 1000 docs
   - Build time < 5 minutes

2. **Short-term (1-3 months):**
   - Add webhook endpoints for content updates
   - Implement incremental index updates
   - Use CDN for search assets

3. **Medium-term (3-6 months):**
   - Evaluate search analytics
   - Choose external search service
   - Implement for largest tenants first

4. **Long-term (6+ months):**
   - Full migration to external search
   - Real-time indexing
   - Advanced search features

## Cost Considerations

| Solution | Monthly Cost | Best For |
|----------|-------------|----------|
| Pagefind (current) | $0 | < 1,000 docs |
| Meilisearch (self-hosted) | ~$50 | 1,000 - 10,000 docs |
| Algolia | $0-500+ | 10,000 - 100,000 docs |
| Elasticsearch | $100-1000+ | 100,000+ docs |

## Monitoring & Alerts

```javascript
// lib/search-monitoring.js
export async function monitorSearchPerformance() {
  const metrics = {
    indexSize: await getIndexSize(),
    buildTime: await getLastBuildTime(),
    searchLatency: await getAverageSearchLatency(),
    tenantCount: await getTenantCount(),
    documentCount: await getDocumentCount()
  };
  
  // Alert if build time > 10 minutes
  if (metrics.buildTime > 600000) {
    await sendAlert('Search index build time exceeding threshold');
  }
  
  // Alert if index size > 100MB
  if (metrics.indexSize > 104857600) {
    await sendAlert('Consider migrating to external search service');
  }
}
```

## Recommendations

### For Your Current Setup:
1. ✅ **Keep current setup** if < 50 tenants
2. ⚠️ **Add monitoring** to track build times
3. 🔄 **Plan migration** when build time > 5 minutes
4. 🚀 **Consider Algolia** for best search UX

### When to Migrate:
- Build time > 10 minutes
- More than 100 tenants
- More than 10,000 documents
- Need real-time search updates
- Users complain about stale search results
