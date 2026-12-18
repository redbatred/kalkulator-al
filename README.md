<p align="center">
  <img src="docs/media/home.jpg" alt="Kalkulator.al home page listing the calculators" width="900">
</p>

# Kalkulator.al

Albanian-language online calculators for Albania and Kosovo: net and gross salary, VAT, loan payments, pensions, BMI and currency conversion, plus a public-holiday calendar and a small blog. It is a static Astro site: pages are rendered to plain HTML at build time, and only the calculators ship JavaScript, as small Preact islands. The live site is at [kalkulator.al](https://kalkulator.al).

![Loan calculator showing a monthly payment](docs/media/kalkulator-kredie.jpg)

## Features

- **Salary:** gross to net and net to gross for Albania and Kosovo, with the contributions and tax shown line by line. The last inputs are remembered in the browser.
- **Pension:** monthly old-age pension for normal, early and deferred retirement.
- **VAT:** add or remove VAT at 20%, 6% or 0%.
- **Loans:** monthly payment, total interest and a full amortization table, in lek or euro.
- **Currency:** converts between ALL, EUR, USD, GBP, CHF, TRY, MKD and RSD using a public rates feed, with a fallback endpoint if the first one fails.
- **BMI:** body mass index, category and the ideal weight range for a given height.
- **Holidays:** the 2026 public holidays for Albania and Kosovo.
- **Blog:** five Markdown articles that link into the calculators.
- **Sharing:** every calculator can copy its result, share it or print it as a PDF.

## Stack

- [Astro](https://astro.build) 5 with static output
- [Preact](https://preactjs.com) for the interactive islands
- Tailwind CSS 4
- TypeScript
- `@astrojs/sitemap` and `@astrojs/partytown`; Vercel Analytics

## How it's built

- Every route is one `.astro` file under `src/pages/`. The tool list, site metadata and keywords live in a single place, `src/site.config.ts`, and the header and the home page read from it.
- `src/layouts/BaseLayout.astro` owns the document head: title, description, canonical URL, Open Graph and Twitter tags, `lang="sq"` and JSON-LD. `src/lib/seo.ts` builds the JSON-LD for each page (website, software application, breadcrumbs, web page), and the FAQ component adds FAQ markup.
- The calculators are Preact components in `src/islands/`, hydrated only on the pages that use them. The arithmetic runs in the browser, so there is no backend.
- Third-party scripts such as analytics and ads are loaded through Partytown in a web worker so they stay off the main thread. Ad slots have fixed heights to avoid layout shift.
- A cookie banner stores the visitor's choice in `localStorage`.
- Blog posts are a content collection in `src/content/blog/` with a typed schema.

## Run locally

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # static output in ./dist
npm run preview   # serve the build
```

## Live

[kalkulator.al](https://kalkulator.al)

## Licence

Copyright © 2026 Redjon Mezani. All rights reserved. The source is published so it can be read and evaluated; no licence to use, copy, modify or distribute it is granted. See [LICENSE](LICENSE).
