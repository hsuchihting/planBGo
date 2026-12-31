import tailwindcss from '@tailwindcss/vite'
export default defineNuxtConfig({
  devtools: { enabled: false },
  telemetry: false,
  compatibilityDate: '2026-12-01',
  css: ['~/assets/main.css'],
  vite: {
    plugins: [
      tailwindcss(),
      {
        name: 'normalize-unctx',
        enforce: 'pre',
        apply: 'build',
        resolveId(id, _, options) {
          if (options.ssr && /\/unctx\/dist\/index\.mjs$/.test(id))
            return { id: 'unctx', external: true }
        },
      },
    ],
  },
  app: {
    head: {
      htmlAttrs: { lang: 'zh-Hant-TW' },
      link: [{ rel: 'icon', href: '/logo.svg' }],
      meta: [
        {
          name: 'google-site-verification',
          content: 'nJBcYvVaP5vYYDDZyMMd-BCHnN_kkgK0WEN-mXl3luA',
        },
      ],
    },
  },
  runtimeConfig: {
    revision: process.env.CF_PAGES_COMMIT_SHA || 'local',
    public: {
      site: process.env.NUXT_PUBLIC_SITE_URL || '',
      email: process.env.NUXT_PUBLIC_CONTACT_EMAIL || '',
      ads: process.env.PUBLIC_ADSENSE_CLIENT_ID || '',
      feed: process.env.PUBLIC_FEED_SLOT || '',
      article: process.env.PUBLIC_ARTICLE_SLOT || '',
      layout: process.env.PUBLIC_FEED_LAYOUT || '',
      ga4: process.env.NUXT_PUBLIC_GA4_ID || 'G-95XTNSSM1D',
    },
  },
  nitro: {
    // One static path rule covers the full national catalog without hitting the Pages rule cap.
    cloudflare: { pages: { routes: { exclude: ['/spots/*'] } } },
    prerender: {
      routes: [
        ...(process.env.NUXT_PUBLIC_SITE_URL ? ['/sitemap.xml'] : []),
        '/about',
        '/privacy',
        '/contact',
      ],
    },
  },
})
