import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import preact from '@astrojs/preact';
import partytown from '@astrojs/partytown';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://kalkulator.al',
  trailingSlash: 'never',
  compressHTML: true,
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },
  build: {
    inlineStylesheets: 'auto',
  },
  integrations: [
    preact({ compat: false }),
    sitemap({
      i18n: {
        defaultLocale: 'sq',
        locales: { sq: 'sq-AL' },
      },
      changefreq: 'weekly',
      priority: 0.7,
      lastmod: new Date(),
    }),
    // Loads AdSense via web-worker so it never blocks the main thread → keeps Core Web Vitals green
    partytown({
      config: { forward: ['dataLayer.push', 'gtag'] },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
