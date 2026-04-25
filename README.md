# Kalkulator.al — Albanian online calculators (Astro + SEO + AdSense)

Static, zero-backend website targeting the Albanian-speaking market with high-intent calculator pages. Built with **Astro 5**, **Tailwind v4**, and **Preact** (only as interactive islands).

## Why this niche

Albanian-speaking audience: ~6–8M (Albania, Kosovo, N. Macedonia/Montenegro, diaspora). Albanian-language calculator/utility queries are evergreen, low-competition, and have **high AdSense CPC** (financial intent).

Core pages built:

| URL | Target queries |
|---|---|
| `/kalkulator-pages` | "kalkulator pages", "paga neto bruto Shqipëri", "kalkulator pagash Kosovë" |
| `/kalkulator-tvsh` | "kalkulator TVSH", "TVSH 20%", "shto/hiq TVSH" |
| `/kalkulator-kredie` | "kalkulator kredie", "kësti mujor", "tabela e amortizimit" |
| `/konvertues-valutash` | "lek euro", "kurs këmbimi", "konvertues valutash" |
| `/kalkulator-bmi` | "kalkulator BMI", "indeksi i masës trupore" |
| `/festat-zyrtare-2026` | "festat zyrtare 2026", "pushimet 2026 Shqipëri" |

## SEO stack (built-in)

- ✅ Pure static HTML (Astro SSG)
- ✅ Per-page `<title>`, meta description, canonical, OG, Twitter
- ✅ JSON-LD: `WebSite`, `Organization`, `BreadcrumbList`, `FAQPage`, `HowTo`, `ItemList`
- ✅ Auto sitemap (`/sitemap-index.xml`) + `robots.txt`
- ✅ Albanian `lang="sq"` + `og:locale="sq_AL"` + `hreflang`
- ✅ Inline critical CSS, prefetch on viewport, font preconnect
- ✅ AdSense loaded via **Partytown** (web worker) → won't block Core Web Vitals
- ✅ Fixed-height ad slots → zero CLS
- ✅ Mobile-first responsive design

## Run locally

```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # static output → ./dist
npm run preview
```

## Going live

1. Buy `kalkulator.al` (or another `.al` domain).
2. Update `site` in `astro.config.mjs` and `SITE.url` in `src/site.config.ts`.
3. Deploy `dist/` to **Cloudflare Pages**, **Netlify**, or **Vercel** (all free).
4. Verify in **Google Search Console**, submit sitemap.
5. Apply to **Google AdSense**. After approval:
   - Set `SITE.adsense.client = 'ca-pub-XXXXXXXXXXXXXXXX'`
   - Set `SITE.adsense.enabled = true`
   - Replace `slot="..."` placeholders in pages with your real ad slot IDs.
6. (Optional) Set `SITE.ga.id = 'G-XXXXXXXXXX'` for Google Analytics.

## Growth playbook

1. **Backlink seed**: post in Albanian Reddit (r/albania, r/kosovo), Facebook groups for accountants ("kontabilistë"), forums.
2. **Add 1 new tool every 2 weeks**: `kalkulator-pensioni`, `kalkulator-kohezgjatjes`, `targat-makinave`, `emrat-e-dites`, `kalkulator-orari-pune`.
3. **Long-tail content**: a `/blog` collection with articles like "Si llogaritet paga neto në 2026" — links into calculator pages.
4. **Schema.org Calculator**: every tool page already has `HowTo`/`FAQ` JSON-LD → eligible for rich results.
5. **Update the `festat-zyrtare-YYYY` page yearly** — it captures massive seasonal traffic in Dec–Jan.

## File map

```
astro.config.mjs              # Astro + sitemap + Preact + Partytown + Tailwind
src/site.config.ts            # All site metadata + tool list (one source of truth)
src/layouts/BaseLayout.astro  # SEO head, JSON-LD, AdSense bootstrap
src/components/               # Header, Footer, AdSlot, FAQ, Breadcrumbs, ToolCard
src/islands/                  # Preact calculators (hydrated on demand)
src/pages/                    # One .astro file per route
public/                       # robots.txt, favicon, OG image
```
