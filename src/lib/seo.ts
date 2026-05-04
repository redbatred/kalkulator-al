import type { Tool } from '~/site.config';
import { SITE } from '~/site.config';

/**
 * WebSite schema — helps Google understand the site and show sitelinks.
 */
export function websiteLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: SITE.url,
    inLanguage: 'sq-AL',
    description: SITE.description,
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE.url}/?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };
}

/**
 * SiteNavigationElement schema — signals to Google which pages are
 * the main nav destinations (boosts sitelinks eligibility).
 */
export function siteNavigationLd(tools: Tool[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SiteNavigationElement',
    name: tools.map((t) => t.short),
    url: tools.map((t) => `${SITE.url}/${t.slug}`),
  };
}

/**
 * Build a SoftwareApplication JSON-LD block for a calculator tool page.
 * Helps the page qualify for richer SERP treatment (free price, category badge).
 */
export function softwareAppLd(tool: Tool, extra: Record<string, unknown> = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.short,
    description: tool.description,
    url: `${SITE.url}/${tool.slug}`,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Any (Web)',
    inLanguage: 'sq-AL',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    ...extra,
  };
}

export function breadcrumbLd(items: { name: string; url?: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      ...(it.url ? { item: it.url } : {}),
    })),
  };
}

export function webPageLd(opts: { url: string; name: string; description: string; dateModified: string; image?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    url: opts.url,
    name: opts.name,
    description: opts.description,
    dateModified: opts.dateModified,
    inLanguage: 'sq-AL',
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    ...(opts.image ? { primaryImageOfPage: { '@type': 'ImageObject', url: opts.image, width: 1200, height: 630 } } : {}),
  };
}
