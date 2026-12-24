import { Metadata } from 'next';
import HealthCheckForm from './HealthCheckForm';

export const metadata: Metadata = {
  alternates: { canonical: '/financial-health-check' },
  title: 'Cek Kesehatan Keuangan Gratis',
  description:
    'Ukur kesehatan keuanganmu secara instan dengan menjawab 7 bagian pertanyaan singkat. Gratis, anonim, tanpa daftar.',
};

export default function HealthCheckPage() {
  return <HealthCheckForm />;
}
