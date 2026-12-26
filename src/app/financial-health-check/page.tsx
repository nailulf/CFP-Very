import { Metadata } from 'next';
import HealthCheckForm from './HealthCheckForm';
import { pageMetadata } from '@/lib/page-metadata';
import { getStartingPrice } from '@/lib/settings-store';

// Saving prices in the admin refreshes this page at once; this is the fallback.
export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  path: '/financial-health-check',
  title: 'Cek Kesehatan Keuangan Gratis',
  description:
    'Jawab 13 pertanyaan singkat dan langsung lihat skor serta 7 rasio kesehatan keuanganmu. Gratis, tanpa daftar.',
});

export default async function HealthCheckPage() {
  return <HealthCheckForm startingPrice={await getStartingPrice()} />;
}
