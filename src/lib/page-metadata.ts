import type { Metadata } from 'next';
import { SITE_NAME } from './structured-data';

// Card from src/app/opengraph-image.jpg.
export const DEFAULT_SHARE_IMAGE = { url: '/opengraph-image.jpg', width: 1200, height: 630 };

/**
 * Search and link-preview metadata for a public page. Use it on every public
 * page: Next.js does not merge `openGraph` field by field, so a page that skips
 * it is shared on WhatsApp with the homepage's title and address.
 */
export function pageMetadata({
  path,
  title,
  description,
  locale = 'id_ID',
  image = DEFAULT_SHARE_IMAGE.url,
  languages,
}: {
  path: `/${string}`;
  title: string;
  description: string;
  locale?: 'id_ID' | 'en_US';
  /** Set this when the route has its own opengraph-image file. */
  image?: string;
  /** The same page at its own address in each language, listed on every version. */
  languages?: Record<string, `/${string}`>;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path, languages },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale,
      url: path,
      title,
      description,
      images: [{ ...DEFAULT_SHARE_IMAGE, url: image }],
    },
  };
}

export const PRIVACY_LANGUAGES = {
  id: '/kebijakan-privasi',
  en: '/privacy-policy',
  'x-default': '/kebijakan-privasi',
} as const;
