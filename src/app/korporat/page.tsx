import React from 'react';
import { Metadata } from 'next';
import { translations } from '@/lib/translations';
import { KorporatHero } from '@/components/sections/korporat/KorporatHero';
import { MengapaFinancialWellness } from '@/components/sections/korporat/MengapaFinancialWellness';
import { TopikProgram } from '@/components/sections/korporat/TopikProgram';
import { TopikLainnya } from '@/components/sections/korporat/TopikLainnya';
import { KorporatGallery } from '@/components/sections/korporat/KorporatGallery';
import { KorporatFlyers } from '@/components/sections/korporat/KorporatFlyers';
import { KorporatTestimonials } from '@/components/sections/korporat/KorporatTestimonials';
import { KorporatFAQ } from '@/components/sections/korporat/KorporatFAQ';
import { KorporatFinalCTA } from '@/components/sections/korporat/KorporatFinalCTA';
import { JsonLd } from '@/components/JsonLd';
import { pageMetadata } from '@/lib/page-metadata';
import { corporateTrainingStructuredData } from '@/lib/structured-data';

export const metadata: Metadata = pageMetadata({
  path: '/korporat',
  image: '/korporat/opengraph-image.jpg',
  // Search results show Indonesian only, the language of the page HTML.
  title: translations.id.korporat.meta.title,
  description: translations.id.korporat.meta.description,
});

export default function KorporatPage() {
  return (
    <>
      <JsonLd data={corporateTrainingStructuredData} />
      <KorporatHero />
      <MengapaFinancialWellness />
      <TopikProgram />
      <TopikLainnya />
      <KorporatGallery />
      <KorporatFlyers />
      <KorporatTestimonials />
      <KorporatFAQ />
      <KorporatFinalCTA />
    </>
  );
}
