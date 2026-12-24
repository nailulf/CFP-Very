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
