// lib/docs.ts
import {
  getDocument,
  fetchLocales,
  fetchPageMap,
  listDocuments,
} from "@/api/docApi";

// export type DocTranslation = {
//     locale: string
//     title: string
//     content: string    // raw MDX content
//     meta: {
//       description?: string
//       sidebarOrder?: number
//       tags?: string[]
//     }
//   }

/**
 * Mock function to get document by tenantId + locale + slug
 */
function normalizeTenantId(id) {
  return id || "default";
}

export async function getDoc(tenantId, locale, slug) {
  try {
    const res = await getDocument(
      tenantId,
      locale,
      slug,
      { next: { tags: [
        `doc:${tenantId}:${locale}:${slug}`
      ] } }
    );
    const data = res?.data || res;

    // try {
    //   console.log("getDoc() data", JSON.stringify(data, null, 2));
    // } catch {}

    if (!data) return null;

    // Normalize various backend/Mongoose shapes into a translation object
    // 1) Direct translation
    if (typeof data.content === "string") return data;

    // 2) Full doc with translations[]
    if (Array.isArray(data.translations)) {
      const tr =
        data.translations.find((t) => t?.locale === locale) ||
        data.translations.find((t) => t?.locale === "en") ||
        data.translations[0];
      if (tr && typeof tr.content === "string") return tr;
    }

    // 3) Mongoose subdocument returned at _doc
    if (data._doc && typeof data._doc.content === "string") {
      return data._doc;
    }

    // 4) Mongoose result with __parentArray (array of translations)
    if (Array.isArray(data.__parentArray)) {
      const tr =
        data.__parentArray.find((t) => t?.locale === locale) ||
        data.__parentArray[0];
      if (tr && typeof tr.content === "string") return tr;
    }

    // 5) Parent doc present at $__parent with translations
    if (data.$__parent && Array.isArray(data.$__parent.translations)) {
      const tr =
        data.$__parent.translations.find((t) => t?.locale === locale) ||
        data.$__parent.translations.find((t) => t?.locale === "en") ||
        data.$__parent.translations[0];
      if (tr && typeof tr.content === "string") return tr;
    }
  } catch (e) {
    return null;
  }
  return null;
}

/**
 * Return list of supported locales for a tenant along with display names.
 * In real implementation, fetch this from your backend.
 */
export async function getLocalesForTenant(tenantId) {
  try {
    const res = await fetchLocales(tenantId, { cache: "no-store" });
    const data = res?.data || res;
    if (Array.isArray(data)) return data;
  } catch {}
  return [];
}

/**
 * Simple direction resolver for locales.
 */
export function getDirection(locale) {
  switch (locale) {
    case "he":
    case "ar":
      return "rtl";
    default:
      return "ltr";
  }
}

/**
 * Get all documents for a tenant (for search indexing)
 * @param {string} tenantId
 * @returns {Promise<Array>} Array of documents with all translations
 */
export async function getAllDocs(tenantId) {
  const res = await listDocuments(tenantId, "en", { cache: "no-store" });
  const data = res?.data || res;
  return Array.isArray(data) ? data : [];
}

/**
 * Get a landing slug for a tenant to use when visiting "/:locale".
 * Falls back to the default tenant and a sensible default if not found.
 */
export async function getLandingSlugForTenant(tenantId, locale = "en") {
  const pageMap = await getPageMapForTenant(tenantId, locale);
  // console.log("pageMap", JSON.stringify(pageMap, null, 2));
  const queue = Array.isArray(pageMap) ? [...pageMap] : [];
  const indexCandidates = [];
  const anyCandidates = [];
  while (queue.length) {
    const node = queue.shift();
    if (!node) continue;
    const route = typeof node.route === "string" ? node.route : null;
    const hasChildren =
      Array.isArray(node.children) && node.children.length > 0;
    const isIndex = node.frontMatter?.asIndexPage === true;
    const isPageType = node.frontMatter?.type === "page";

    if (route) {
      if (isIndex) indexCandidates.push(route);
      if (!hasChildren || isPageType || isIndex) anyCandidates.push(route);
    }

    if (hasChildren) queue.push(...node.children);
  }
  const pick = indexCandidates[0] || anyCandidates[0];
  if (pick) {
    const prefix = `/${locale}/`;
    if (pick.startsWith(prefix)) return pick.slice(prefix.length);
    return pick.replace(/^\/+/, "");
  }
  return null;
}

/**
 * Build a Nextra-like pageMap from remote docs for a tenant and locale.
 * This allows the sidebar/navbar to render a structure without static _meta files.
 */
export async function getPageMapForTenant(tenantId, locale) {
  // Try backend page-map first
  try {
    const res = await fetchPageMap(tenantId, locale, {
      cache: "no-store",
      tags: [
        `page-map:${tenantId}:${locale}`
      ]
    });
    const data = res?.data || res;
    if (Array.isArray(data) && data.length > 0) {
      return data;
    }
  } catch {}

  return [];
}
