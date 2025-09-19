import Link from "next/link";
import { Footer } from "nextra-theme-docs";
import { Banner, Head, Search } from "nextra/components";
import NextraForkNavbar from "@/components/platform/NextraForkNavbar";

/**
 * Creates a banner component with theme-aware content
 * @param {Object} theme - Theme configuration object
 * @param {string} storageKey - Storage key for banner dismissal
 * @returns {JSX.Element} Banner component
 */
export const createBanner = (theme, storageKey = "nextra-banner") => {
  if (!theme.bannerContent) return null;
  return (
    <Banner
      key="banner"
      storageKey={storageKey}
      dismissible={theme.bannerDismissible}
      className={theme.bannerStyle ? `banner-${theme.bannerStyle}` : undefined}
    >
      {theme.bannerContent}
    </Banner>
  );
};

/**
 * Creates a navbar component with theme and navigation configuration
 * @param {Object} theme - Theme configuration object
 * @param {Object} navOptions - Optional navigation parameters from docs
 * @returns {JSX.Element} Navbar component
 */
export const createNavbar = (theme, navOptions = {}) => {
  const {
    projectLink,
    projectIcon,
    chatLink,
    chatIcon,
    logoUrl,
    customNavItems = []
  } = theme;

  return (
    <NextraForkNavbar
      key="navbar"
      className={theme.navbarStyle ? `navbar-${theme.navbarStyle}` : undefined}
      align={theme.navbarAlign || 'left'}
      logo={
        <img
          src={logoUrl || "/next.svg"}
          alt="Logo"
          className="h-6"
        />
      }
      projectLink={projectLink}
      projectIcon={projectIcon}
      chatLink={chatLink}
      chatIcon={chatIcon}
      middleLinks={customNavItems}
      search={navOptions.searchNode}
      {...navOptions.customProps}
    >
      {navOptions.children}
    </NextraForkNavbar>
  );
};

/**
 * Creates a footer component with theme-aware content
 * @param {Object} theme - Theme configuration object
 * @returns {JSX.Element} Footer component
 */
export const createFooter = (theme) => (
  <Footer key="footer">
    <div className="flex flex-col gap-2 items-center">
      <div>{theme.footerContent || theme.footer || `© ${new Date().getFullYear()} Your Company`}</div>
      {Array.isArray(theme.footerLinks) && theme.footerLinks.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {theme.footerLinks.map((link, idx) => (
            <a key={idx} href={link.href} target="_blank" rel="noopener noreferrer" className="text-sm opacity-80 hover:opacity-100">
              {link.title || link.text || link.href}
            </a>
          ))}
        </div>
      )}
    </div>
  </Footer>
);

/**
 * Creates a head component with theme-aware configuration
 * @param {Object} theme - Theme configuration object
 * @param {Object} headOptions - Optional head parameters
 * @returns {JSX.Element} Head component
 */
export const createHead = (theme, headOptions = {}) => {
  const { 
    faviconGlyph,
    color,
    primaryColor,
    primarySaturation,
    primaryLightness,
    customMeta = []
  } = theme;

  // Merge theme color with headOptions color
  const finalColor = headOptions.color || color || {
    hue: primaryColor || 220,
    saturation: primarySaturation || 60,
    lightness: primaryLightness || 50
  };

  return (
    <Head
      color={finalColor}
      faviconGlyph={headOptions.faviconGlyph || faviconGlyph}
      {...headOptions.customProps}
    >
      {/* Theme-specific meta tags */}
      {customMeta.map((meta, index) => (
        <meta key={index} {...meta} />
      ))}
      {/* Additional children from headOptions */}
      {headOptions.children}
    </Head>
  );
};

/**
 * Creates all layout components based on theme and navigation options
 * @param {Object} theme - Theme configuration object
 * @param {Object} navOptions - Optional navigation parameters from docs
 * @returns {Object} Object containing all layout components
 */
export const createLayoutComponents = (theme, navOptions = {}) => ({
  banner: createBanner(theme, navOptions.bannerStorageKey),
  navbar: createNavbar(theme, navOptions),
  footer: createFooter(theme),
  head: createHead(theme, navOptions.head || {})
});