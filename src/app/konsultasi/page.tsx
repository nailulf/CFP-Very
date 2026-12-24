import React from 'react';
import { Metadata } from 'next';
import { KonsultasiHero } from '@/components/sections/konsultasi/KonsultasiHero';
import { BagaimanaKamiMembantu } from '@/components/sections/konsultasi/BagaimanaKamiMembantu';
import { LayananKonsultasi } from '@/components/sections/konsultasi/LayananKonsultasi';
import { AlurKonsultasi } from '@/components/sections/konsultasi/AlurKonsultasi';
import { KonsultasiFAQ } from '@/components/sections/konsultasi/KonsultasiFAQ';
import { JsonLd } from '@/components/JsonLd';
import { pageMetadata } from '@/lib/page-metadata';
import { getPublishedPackagePricing } from '@/lib/settings-store';
import { consultationStructuredData } from '@/lib/structured-data';

// Saving prices in the admin refreshes this page at once; this is the fallback.
export const revalidate = 3600;

const description =
  'Konsultasi 1-on-1 dengan perencana keuangan CFP® untuk pribadi, pasangan, dan keluarga. Petakan kondisi keuanganmu, lalu susun strategi sesuai tujuanmu.';

export const metadata: Metadata = pageMetadata({
  path: '/konsultasi',
  title: 'Konsultasi Keuangan Pribadi & Keluarga',
  description,
});

export default async function KonsultasiPage() {
  const pricing = await getPublishedPackagePricing();
  return (
    <main>
      <JsonLd data={consultationStructuredData(description, pricing)} />
      <KonsultasiHero />
      <BagaimanaKamiMembantu />
      <LayananKonsultasi />
      <AlurKonsultasi />
      <KonsultasiFAQ />
    </main>
  );
}
