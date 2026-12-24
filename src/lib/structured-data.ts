import { KONSULTASI_PACKAGES } from './konsultasi-packages';
import { resolveAmount, type PackagePricing } from './settings-config';
import { translations } from './translations';

// Facts about the brand and the planner for search engines and AI tools.
// Keep it to verifiable facts, and in step with what the website says.
export const SITE_URL = 'https://www.temantumbuh.com';
export const SITE_NAME = 'Teman Tumbuh';

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const PLANNER_ID = `${SITE_URL}/#aditya-very-cleverina`;
const INSTAGRAM_URL = 'https://www.instagram.com/verycleverina/';

export const homeStructuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: SITE_NAME,
      alternateName: ['TemanTumbuh', 'temantumbuh.com'],
      url: `${SITE_URL}/`,
      inLanguage: 'id-ID',
      publisher: { '@id': ORGANIZATION_ID },
    },
    {
      '@type': 'Organization',
      '@id': ORGANIZATION_ID,
      name: SITE_NAME,
      alternateName: 'TemanTumbuh',
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/icon_1.png`,
      description:
        'Pelatihan keuangan karyawan untuk perusahaan, serta konsultasi keuangan pribadi, pasangan, dan keluarga.',
      telephone: '+6281806484635',
      sameAs: [INSTAGRAM_URL],
      employee: { '@id': PLANNER_ID },
    },
    {
      '@type': 'Person',
      '@id': PLANNER_ID,
      name: 'Aditya Very Cleverina',
      honorificSuffix: 'CFP®',
      jobTitle: 'Perencana Keuangan',
      url: `${SITE_URL}/`,
      sameAs: [INSTAGRAM_URL],
      worksFor: { '@id': ORGANIZATION_ID },
      hasCredential: {
        '@type': 'EducationalOccupationalCredential',
        name: 'Certified Financial Planner (CFP®)',
      },
    },
  ],
};

// Enough about the provider to stand on its own; the homepage has the rest.
const provider = {
  '@type': 'Organization',
  '@id': ORGANIZATION_ID,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
};

// Search engines read the Indonesian page, so these use the Indonesian copy.
const korporat = translations.id.korporat;

export const corporateTrainingStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${SITE_URL}/korporat#service`,
  name: korporat.meta.title,
  serviceType: 'Pelatihan keuangan karyawan',
  description: korporat.meta.description,
  url: `${SITE_URL}/korporat`,
  provider,
  audience: { '@type': 'BusinessAudience', audienceType: 'Perusahaan, tim HR dan L&D' },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: korporat.topics.title,
    itemListElement: korporat.topics.items.map((topic) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: topic.title, description: topic.desc },
    })),
  },
};

/** Prices come from the admin settings; without them the offers are left out. */
export function consultationStructuredData(description: string, pricing: PackagePricing | null) {
  const copy = translations.id.konsultasi.booking.packages.items;
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${SITE_URL}/konsultasi#service`,
    name: 'Konsultasi Keuangan Pribadi & Keluarga',
    serviceType: 'Konsultasi perencanaan keuangan',
    description,
    url: `${SITE_URL}/konsultasi`,
    provider,
    ...(pricing && {
      offers: KONSULTASI_PACKAGES.map(({ id }) => {
        const item = copy.find((c) => c.id === id);
        return {
          '@type': 'Offer',
          name: item?.name,
          description: item && `${item.audience}: ${item.features.join(', ')}.`,
          price: resolveAmount(pricing[id]),
          priceCurrency: 'IDR',
          url: `${SITE_URL}/konsultasi/booking`,
        };
      }),
    }),
  };
}
