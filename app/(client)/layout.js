import "./styles.css";
import { Layout } from "nextra-theme-docs";
import NextraForkSearch from "@/components/platform/NextraForkSearch";
import { cookies } from "next/headers";
import { fetchThemeForTenant } from "@/lib/theme";
import {
  getLocalesForTenant,
  getDirection,
  getPageMapForTenant,
} from "@/lib/docs";
import { createLayoutComponents } from "@/components/platform/layout-components";

export const metadata = {
  title: "Docs Portal",
  description: "Docs Portal",
};

export const dynamic = 'force-dynamic'

export default async function ClientLayout({ children }) {
  const cookieStore = await cookies();
  const tenantKey = cookieStore.get("tenantId")?.value ?? "default"; // may be slug
  const currentLocale = cookieStore.get("NEXT_LOCALE")?.value ?? "en";

  const theme = await fetchThemeForTenant(tenantKey);
  const resolvedTenantId = theme?.tenantId || tenantKey;
  const pageMap = await getPageMapForTenant(resolvedTenantId, currentLocale);
  const i18nLocales = await getLocalesForTenant(resolvedTenantId);

  // try {
  //   if (Array.isArray(pageMap)) {
  //     console.log('Nextra Layout pageMap payload:', {
  //       tenantId,
  //       locale: currentLocale,
  //       length: pageMap.length,
  //       sample: JSON.stringify(pageMap.slice(0, 10), null, 2)
  //     })
  //   } else {
  //     console.log('Nextra Layout pageMap payload (non-array):', { tenantId, locale: currentLocale, pageMap })
  //   }
  // } catch {}

  const bannerStorageKey = theme.bannerContent
    ? `banner:${resolvedTenantId}:${currentLocale}:${String(theme.bannerContent).length}`
    : undefined;

  const navOptions = {
    search: theme.search !== false,
    sidebar: theme.sidebar,
    toc: theme.toc,
    editLink: theme.editLink !== false,
    feedback: theme.feedback || {
      content: "Question? Give us feedback →",
      labels: "feedback",
    },
    head: { children: theme.customHeadContent, customProps: theme.headProps },
    customProps: {},
    bannerStorageKey,
  };

  const searchProp = navOptions.search ? (
    <NextraForkSearch
      placeholder={theme.searchPlaceholder || "Search documentation…"}
      searchOptions={{
        filters: { tenant: [resolvedTenantId], locale: [currentLocale] },
      }}
    />
  ) : (
    false
  );
  const { banner, navbar, footer, head } = createLayoutComponents(
    theme,
    { ...navOptions, searchNode: searchProp }
  );
  const themeSwitchProp =
    typeof theme.themeSwitch === "object" ? theme.themeSwitch : undefined;

  return (
    <>
      {head}
      <body>
        <div
          dir={getDirection(currentLocale)}
          className="antialiased"
          style={theme.cssVars ?? {}}
        >
          <Layout
            banner={banner}
            navbar={navbar}
            footer={footer}
            pageMap={pageMap}
            search={searchProp}
            sidebar={navOptions.sidebar}
            toc={navOptions.toc}
            editLink={navOptions.editLink}
            feedback={navOptions.feedback}
            docsRepositoryBase={
              theme.docsRepositoryBase || "https://github.com/your-org/docs"
            }
            themeSwitch={themeSwitchProp}
            darkMode={theme.darkMode}
            i18n={i18nLocales}
          >
            {children}
          </Layout>
        </div>
      </body>
    </>
  );
}
