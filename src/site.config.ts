export const SITE = {
  name: 'Kalkulator.al',
  shortName: 'Kalkulator',
  url: 'https://kalkulator.al',
  locale: 'sq-AL',
  description:
    'Kalkulator falas online për Shqipërinë dhe Kosovën: pagë neto/bruto, TVSH, kredi, BMI, konvertues valutash dhe më shumë. Pa regjistrim, i shpejtë, i saktë.',
  keywords: [
    'kalkulator',
    'kalkulator page',
    'kalkulator pages',
    'kalkulator pagash',
    'llogarit pagen',
    'llogarit pages',
    'pagë neto bruto Shqipëri',
    'bruto ne neto',
    'bruto to neto',
    'bruto to neto albania',
    'neto ne bruto',
    'kalkulator TVSH',
    'kalkulator kredie',
    'konvertues valutash',
    'lek euro',
    'kalkulator BMI',
    'festat zyrtare 2026',
    'Kosovë',
    'Shqipëri',
  ],
  // Replace before going live in production
  adsense: {
    client: 'ca-pub-3967553861081429',
    enabled: false, // kalo ne true pasi te aprovohet llogaria
  },
  ga: {
    id: 'G-CDJC8JPYSB',
  },
  author: 'Kalkulator.al',
} as const;

export type Tool = {
  slug: string;
  title: string;
  short: string;
  nav: string; // very short label for header nav
  description: string;
  icon: string; // key from src/lib/icons.ts
  category: 'Financa' | 'Shëndet' | 'Kohë' | 'Konvertues';
};

export const TOOLS: Tool[] = [
  {
    slug: 'kalkulator-pensioni',
    title: 'Llogaritje Pensioni | Kalkulator Pensioni Shqipëri 2026',
    short: 'Kalkulator pensioni',
    nav: 'Pension',
    description:
      'Llogaritje pensioni online: llogarit pensionin mujor të pleqërisë sipas formulës zyrtare shqiptare 2026. Pension i hershëm, normal dhe i shtyrë. Baza ISSH.',
    icon: 'landmark',
    category: 'Financa',
  },
  {
    slug: 'kalkulator-pages',
    title: 'Llogaritje Rroge | Bruto Neto, Neto Bruto | Shqipëri & Kosovë 2026',
    short: 'Kalkulator page',
    nav: 'Paga',
    description:
      'Llogaritje rroge falas: konverto rroga bruto neto dhe neto bruto për Shqipërinë dhe Kosovën. Llogaritje page me sigurime, tatim dhe kosto punëdhënësi. Përditësuar 2026.',
    icon: 'landmark',
    category: 'Financa',
  },
  {
    slug: 'kalkulator-tvsh',
    title: 'Llogaritje TVSH | Kalkulator TVSH 20% / 6% Shqipëri',
    short: 'Kalkulator TVSH',
    nav: 'TVSH',
    description:
      'Llogaritje TVSH falas: shto ose hiq TVSH-në (20%, 6%, 0%) menjëherë. Kalkulator TVSH për fatura, çmime dhe mallra në Shqipëri.',
    icon: 'receipt',
    category: 'Financa',
  },
  {
    slug: 'kalkulator-kredie',
    title: 'Kalkulator Kredie | Kësti Mujor & Tabela e Amortizimit',
    short: 'Kalkulator kredie',
    nav: 'Kredie',
    description:
      'Llogarit këstin mujor të kredisë, interesat totale dhe shfaq tabelën e plotë të amortizimit. Për kredi konsumatore dhe hipotekare.',
    icon: 'calculator',
    category: 'Financa',
  },
  {
    slug: 'konvertues-valutash',
    title: 'Konvertues Valutash | LEK, EUR, USD, GBP, CHF',
    short: 'Konvertues valutash',
    nav: 'Valuta',
    description:
      'Konverto shpejt midis Lekut shqiptar, Euros, Dollarit dhe valutave kryesore. Kursi përditësohet me Bankën e Shqipërisë.',
    icon: 'repeat',
    category: 'Konvertues',
  },
  {
    slug: 'kalkulator-bmi',
    title: 'Llogaritje BMI | Kalkulator BMI / IMT Shqip',
    short: 'Kalkulator BMI',
    nav: 'BMI',
    description:
      'Llogaritje BMI (Indeksi i Masës Trupore / IMT) falas: fut gjatësinë dhe peshën, merr BMI-në dhe kategorinë shëndetësore menjëherë. Pesha ideale sipas gjatësisë.',
    icon: 'scale',
    category: 'Shëndet',
  },
  {
    slug: 'festat-zyrtare-2026',
    title: 'Festat Zyrtare 2026 | Shqipëri & Kosovë',
    short: 'Festat 2026',
    nav: 'Festat',
    description:
      'Lista e plotë e festave zyrtare dhe pushimeve për vitin 2026 në Shqipëri dhe Kosovë me datat ekzakte.',
    icon: 'calendar-days',
    category: 'Kohë',
  },
];
