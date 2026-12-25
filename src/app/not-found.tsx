import type { Metadata } from 'next';
import { NotFoundContent } from '@/components/sections/NotFoundContent';
import { translations } from '@/lib/translations';

export const metadata: Metadata = {
  title: translations.id.notFound.title,
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return <NotFoundContent />;
}
