export const mockDocs = [
    {
      tenantId: "default",
      slug: "getting-started/introduction",
      translations: [
        {
          locale: "en",
          title: "Introduction (Default)",
          content: `
    # Introduction – Default Tenant
    
    Welcome to Default tenant docs. This is the English version.
    
    <OpenApi specName="user-api" />
    
    <Try method="post" url="/api/users" />
            `.trim(),
          meta: {
            description: "Intro page for Default tenant docs in English",
            sidebarOrder: 1,
            tags: ["intro"],
          },
        },
        {
          locale: "bn",
          title: "পরিচিতি (ডিফল্ট)",
          content: `
    # পরিচিতি – ডিফল্ট টেন্যান্ট
    
    ডিফল্ট টেন্যান্টের ডকুমেন্টেশনে স্বাগতম। এটি বাংলায় পাতা।
    
    <OpenApi specName="user-api" />
    
    <Try method="post" url="/api/users" />
            `.trim(),
          meta: {
            description: "ডিফল্ট টেন্যান্ট ডকুমেন্টেশনের পরিচিতি পাতা",
            sidebarOrder: 1,
            tags: ["intro", "bn"],
          },
        },
      ],
    },
  
    // Default tenant – additional chapters for sidebar/navigation testing
    {
      tenantId: "default",
      slug: "getting-started/installation",
      translations: [
        {
          locale: "en",
          title: "Installation",
          content: `
  # Installation
  
  Install the CLI and initialize your project.
  
  ## Prerequisites
  - Node.js 18+
  - npm or pnpm
  
  ## Steps
  1. Install package
  2. Run init
  
  <Try method="get" url="/api/install/check" />
          `.trim(),
          meta: { sidebarOrder: 2, tags: ["getting-started"] }
        },
        {
          locale: "bn",
          title: "ইনস্টলেশন",
          content: `
  # ইনস্টলেশন
  
  CLI ইনস্টল করে প্রোজেক্ট শুরু করুন।
          `.trim(),
          meta: { sidebarOrder: 2, tags: ["getting-started","bn"] }
        }
      ]
    },
    {
      tenantId: "default",
      slug: "getting-started/configuration",
      translations: [
        {
          locale: "en",
          title: "Configuration",
          content: `
  # Configuration
  
  Configure environment variables and tenants.
  
  ## .env
  NEXT_PUBLIC_API_URL=https://api.example.com
          `.trim(),
          meta: { sidebarOrder: 3, tags: ["getting-started"] }
        },
        {
          locale: "bn",
          title: "কনফিগারেশন",
          content: `
  # কনফিগারেশন
  
  এনভায়রনমেন্ট ভ্যারিয়েবল এবং টেন্যান্ট কনফিগার করুন।
          `.trim(),
          meta: { sidebarOrder: 3, tags: ["getting-started","bn"] }
        }
      ]
    },
    {
      tenantId: "default",
      slug: "guides/authentication",
      translations: [
        {
          locale: "en",
          title: "Authentication Guide",
          content: `
  # Authentication Guide
  
  This guide explains API key and OAuth flows.
  
  ## API Key
  Send \`Authorization: Bearer <token>\`.
          `.trim(),
          meta: { sidebarOrder: 1, tags: ["guides"] }
        },
        {
          locale: "bn",
          title: "অথেন্টিকেশন গাইড",
          content: `
  # অথেন্টিকেশন গাইড
  
  API কী এবং OAuth ফ্লো ব্যাখ্যা করা হয়েছে।
          `.trim(),
          meta: { sidebarOrder: 1, tags: ["guides","bn"] }
        }
      ]
    },
    {
      tenantId: "default",
      slug: "api-reference/authentication",
      translations: [
        {
          locale: "en",
          title: "Auth API",
          content: `
  # Auth API
  
  Endpoints for login and token refresh.
  
  <OpenApi specName="auth-api" />
          `.trim(),
          meta: { sidebarOrder: 1, tags: ["api"] }
        }
      ]
    },
    {
      tenantId: "default",
      slug: "api-reference/users",
      translations: [
        {
          locale: "en",
          title: "Users API (Default)",
          content: `
  # Users API (Default)
  
  List, create, update and delete users for default tenant.
  
  <OpenApi specName="users-api" />
          `.trim(),
          meta: { sidebarOrder: 2, tags: ["api"] }
        }
      ]
    },
  
    // Client A sample content
    {
      tenantId: "clientA",
      slug: "getting-started/introduction",
      translations: [
        {
          locale: "en",
          title: "Introduction (Client A)",
          content: `
  # Introduction – Client A
  
  Welcome to Client A docs. This is the English version for Client A.
  
  <OpenApi specName="client-a-api" />
  
  <Try method="get" url="/api/client-a/ping" />
          `.trim(),
          meta: {
            description: "Intro page for Client A docs in English",
            sidebarOrder: 1,
            tags: ["intro", "clientA"],
          },
        },
        {
          locale: "fr",
          title: "Introduction (Client A)",
          content: `
  # Introduction – Client A (FR)
  
  Bienvenue dans la documentation Client A (FR).
          `.trim(),
          meta: {
            description: "Page d'introduction pour Client A (Français)",
            sidebarOrder: 1,
            tags: ["intro", "fr"],
          },
        }
      ]
    },
  
    // Client B sample content for the same intro slug to avoid fallback confusion
    {
      tenantId: "clientB",
      slug: "getting-started/introduction",
      translations: [
        {
          locale: "en",
          title: "Introduction (Client B)",
          content: `
  # Introduction – Client B
  
  Welcome to Client B docs. English version.
  
  <OpenApi specName="client-b-api" />
  
  <Try method="get" url="/api/client-b/health" />
          `.trim(),
          meta: {
            description: "Intro page for Client B docs in English",
            sidebarOrder: 1,
            tags: ["intro", "clientB"],
          },
        },
        {
          locale: "fr",
          title: "Introduction (Client B)",
          content: `
  # Introduction – Client B (FR)
  
  Bienvenue dans la documentation Client B.
          `.trim(),
          meta: {
            description: "Page d'introduction pour Client B (Français)",
            sidebarOrder: 1,
            tags: ["intro", "fr"],
          },
        }
      ]
    },
  
    {
      tenantId: "clientB",
      slug: "api-reference/users",
      translations: [
        {
          locale: "en",
          title: "Users API (Client B)",
          content: `
    # Users API
    
    List, create, update and delete users.
    
    <OpenApi specName="users-api" />
    
    <Try method="get" url="/api/users" />
            `.trim(),
          meta: {
            description: "Client B – API reference for users endpoint (English)",
            sidebarOrder: 2,
            tags: ["api", "users"],
          },
        },
        {
          locale: "fr",
          title: "API des utilisateurs (Client B)",
          content: `
    # API des utilisateurs
    
    Lister, créer, mettre à jour et supprimer des utilisateurs.
    
    <OpenApi specName="users-api" />
    
    <Try method="get" url="/api/users" />
            `.trim(),
          meta: {
            description: "Client B – Référence API pour l'endpoint utilisateurs (Français)",
            sidebarOrder: 2,
            tags: ["api", "utilisateurs"],
          },
        },
      ],
    },
  ];


  export   const mockThemes = {
    default: {
      logoUrl: '/logo-1.jpg',
      faviconGlyph: '📘',
      color: { hue: 220, saturation: 60, lightness: 50 },
      darkMode: false,
      navigation: true,
      bannerContent: 'Welcome to our documentation portal! 🚀',
      footer: null, // will use default
      projectLink: 'https://github.com/your-org/docs',
      chatLink: 'https://discord.gg/your-server',
      docsRepositoryBase: 'https://github.com/your-org/docs/tree/main',
      editLink: true,
      search: true,
      themeSwitch: {
        light: 'Light',
        dark: 'Dark', 
        system: 'System'
      },
      customNavItems: [
        {
          href: 'https://facebook.com/yourpage',
          title: 'Facebook',
          text: 'FB' // Use text instead of JSX for now
        }
      ],
      customMeta: [
        { name: 'theme-color', content: '#3B82F6' }
      ],
      sidebar: {
        defaultMenuCollapseLevel: 2,
        toggleButton: true
      },
      toc: {
        float: true,
        title: 'On This Page',
        backToTop: 'Scroll to top'
      },
      cssVars: {
        '--nextra-navbar-height': '64px',
        '--nextra-footer-padding': '32px'
      }
    },
    clientA: {
      logoUrl: '/next.svg',
      faviconGlyph: '🅰️',
      color: { hue: 120, saturation: 70, lightness: 40 },
      darkMode: true,
      navigation: true,
      bannerContent: 'Client A Documentation - Now with enhanced features! ✨',
      footer: '© 2025 Client A. All rights reserved.',
      projectLink: 'https://github.com/clientA/project',
      chatLink: 'https://slack.clientA.com',
      docsRepositoryBase: 'https://github.com/clientA/docs/tree/main',
      editLink: true,
      search: true,
      themeSwitch: {
        light: 'Light Mode',
        dark: 'Dark Mode',
        system: 'Auto'
      },
      customNavItems: [
        {
          href: 'https://twitter.com/clientA',
          title: 'Twitter',
          text: 'X'
        },
        {
          href: 'https://linkedin.com/company/clientA',
          title: 'LinkedIn',
          text: 'in'
        }
      ],
      customMeta: [
        { name: 'theme-color', content: '#10B981' },
        { property: 'og:site_name', content: 'Client A Docs' }
      ],
      sidebar: {
        defaultMenuCollapseLevel: 1,
        toggleButton: true
      },
      toc: {
        float: true,
        title: 'Contents',
        backToTop: 'Back to top'
      },
      cssVars: {
        '--nextra-navbar-height': '56px'
      }
    },
    clientB: {
      logoUrl: '/next.svg',
      faviconGlyph: '🅱️',
      color: { hue: 340, saturation: 65, lightness: 45 },
      darkMode: false,
      navigation: false,  // maybe clientB doesn't want next/prev nav links
      bannerContent: 'Client B Platform Documentation',
      footer: 'Powered by Client B © 2025',
      projectLink: 'https://gitlab.com/clientB/docs',
      chatLink: null, // No chat for clientB
      docsRepositoryBase: 'https://gitlab.com/clientB/docs/-/tree/main',
      editLink: false, // No edit links for clientB
      search: true,
      themeSwitch: false, // Disable theme switch for clientB
      customNavItems: [], // No custom nav items for clientB
      customMeta: [
        { name: 'theme-color', content: '#E11D48' },
        { name: 'robots', content: 'noindex,nofollow' } // Private docs
      ],
      sidebar: {
        defaultMenuCollapseLevel: 3,
        toggleButton: false
      },
      toc: {
        float: false,
        title: 'Table of Contents',
        backToTop: false
      },
      cssVars: {
        '--nextra-navbar-height': '64px'
      }
    }
  }