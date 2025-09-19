/** @type {import('next').NextConfig} */
import nextra from "nextra";

const withNextra = nextra({
  // Disable built-in Pagefind search; we render a custom backend-powered search
  search: false,
  // Keep locale prefixes in generated links and route matching
  unstable_shouldAddLocaleToLinks: true
});

const nextConfig = withNextra({
  // Next 15+: use `turbopack.resolveAlias` (replaces experimental.turbo)
  // turbopack: {
  //   resolveAlias: {
  //     // Path to your `mdx-components` file with extension
  //     "next-mdx-import-source-file": "./components/mdx-components.jsx",
  //   },
  // },
  i18n: {
    locales: ["en", "bn", "fr"], // e.g. English, Bengali, French
    defaultLocale: "en",
  },
});

export default nextConfig;
