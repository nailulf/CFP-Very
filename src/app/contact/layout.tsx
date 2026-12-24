import type { Metadata } from 'next';

// The page itself is a client component, which cannot export metadata.
export const metadata: Metadata = {
  alternates: { canonical: '/contact' },
  title: 'Kontak',
  description:
    'Hubungi TemanTumbuh untuk pelatihan keuangan karyawan atau konsultasi keuangan pribadi, pasangan, dan keluarga.',
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
