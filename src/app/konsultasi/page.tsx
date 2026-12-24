import React from 'react';
import { Metadata } from 'next';
import { KonsultasiHero } from '@/components/sections/konsultasi/KonsultasiHero';
import { BagaimanaKamiMembantu } from '@/components/sections/konsultasi/BagaimanaKamiMembantu';
import { LayananKonsultasi } from '@/components/sections/konsultasi/LayananKonsultasi';
import { AlurKonsultasi } from '@/components/sections/konsultasi/AlurKonsultasi';
import { KonsultasiFAQ } from '@/components/sections/konsultasi/KonsultasiFAQ';
import { pageMetadata } from '@/lib/page-metadata';

export const metadata: Metadata = pageMetadata({
  path: '/konsultasi',
  title: 'Konsultasi Keuangan Pribadi & Keluarga',
  description:
    'Konsultasi 1-on-1 dengan perencana keuangan CFP® untuk pribadi, pasangan, dan keluarga. Petakan kondisi keuanganmu, lalu susun strategi sesuai tujuanmu.',
});

export default function KonsultasiPage() {
  return (
    <main>
      <KonsultasiHero />
      <BagaimanaKamiMembantu />
      <LayananKonsultasi />
      <AlurKonsultasi />
      <KonsultasiFAQ />
    </main>
  );
}
