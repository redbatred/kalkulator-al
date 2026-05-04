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
    client: 'ca-pub-0000000000000000', // <-- vendos ID-në tënde të AdSense
    enabled: false, // kalo ne true pasi te aprovohet llogaria
  },
  ga: {
    id: '', // p.sh. 'G-XXXXXXXXXX'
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
    title: 'Kalkulator Pensioni — Pensioni i Pleqërisë Shqipëri 2026',
    short: 'Kalkulator pensioni',
    nav: 'Pension',
    description:
      'Llogarit pensionin mujor të pleqërisë sipas formulës zyrtare shqiptare: pjesa bazë + pjesa nga fitimet. Parametrat 2026 (ISSH).',
    icon: 'landmark',
    category: 'Financa',
  },
  {
    slug: 'kalkulator-pages',
    title: 'Bruto ne Neto — Kalkulator Page Shqipëri & Kosovë 2026',
    short: 'Kalkulator page',
    nav: 'Paga',
    description:
      'Konverto pagën bruto ne neto (ose neto ne bruto) falas — kalkulator page për Shqipërinë dhe Kosovën. Shih sigurimet, tatimin dhe koston e punëdhënësit menjëherë. Bruto to neto Albania 2026.',
    icon: 'landmark',
    category: 'Financa',
  },
  {
    slug: 'kalkulator-tvsh',
    title: 'Kalkulator TVSH — Shto ose Hiq 20% / 6%',
    short: 'Kalkulator TVSH',
    nav: 'TVSH',
    description:
      'Llogarit TVSH-në (20%, 6%, 0%) për fatura dhe çmime në Shqipëri. Shto TVSH ose hiq TVSH nga një vlerë.',
    icon: 'receipt',
    category: 'Financa',
  },
  {
    slug: 'kalkulator-kredie',
    title: 'Kalkulator i Kredisë — Kësti Mujor & Tabela e Amortizimit',
    short: 'Kalkulator kredie',
    nav: 'Kredie',
    description:
      'Llogarit këstin mujor të kredisë, interesat totale dhe shfaq tabelën e plotë të amortizimit. Për kredi konsumatore dhe hipotekare.',
    icon: 'calculator',
    category: 'Financa',
  },
  {
    slug: 'konvertues-valutash',
    title: 'Konvertues Valutash — LEK, EUR, USD, GBP, CHF',
    short: 'Konvertues valutash',
    nav: 'Valuta',
    description:
      'Konverto shpejt midis Lekut shqiptar, Euros, Dollarit dhe valutave kryesore. Kursi përditësohet me Bankën e Shqipërisë.',
    icon: 'repeat',
    category: 'Konvertues',
  },
  {
    slug: 'kalkulator-bmi',
    title: 'Kalkulator BMI — Indeksi i Masës Trupore',
    short: 'Kalkulator BMI',
    nav: 'BMI',
    description:
      'Llogarit indeksin e masës trupore (IMT/BMI) dhe peshën ideale sipas gjatësisë. Falas dhe pa regjistrim.',
    icon: 'scale',
    category: 'Shëndet',
  },
  {
    slug: 'festat-zyrtare-2026',
    title: 'Festat Zyrtare 2026 — Shqipëri & Kosovë',
    short: 'Festat 2026',
    nav: 'Festat',
    description:
      'Lista e plotë e festave zyrtare dhe pushimeve për vitin 2026 në Shqipëri dhe Kosovë me datat ekzakte.',
    icon: 'calendar-days',
    category: 'Kohë',
  },
];
