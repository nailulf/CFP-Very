import { Metadata } from 'next';
import HealthCheckForm from './HealthCheckForm';
import { pageMetadata } from '@/lib/page-metadata';

export const metadata: Metadata = pageMetadata({
  path: '/financial-health-check',
  title: 'Cek Kesehatan Keuangan Gratis',
  description:
    'Ukur kesehatan keuanganmu secara instan dengan menjawab 7 bagian pertanyaan singkat. Gratis, anonim, tanpa daftar.',
});

export default function HealthCheckPage() {
  return <HealthCheckForm />;
}
