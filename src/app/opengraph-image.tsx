import { renderShareCard } from '@/lib/share-card'

// Default social-share card, used by every route that doesn't define
// its own opengraph image (e.g. blog posts without a coverImage).
export const alt = 'Teman Tumbuh — Perencana Keuangan & Personal Finance Coach'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  return renderShareCard({
    label: 'PERENCANA KEUANGAN',
    headline: 'Teman Tumbuh',
    text: 'Edukasi & pendampingan keuangan yang masuk akal — tanpa jargon, cuma kejelasan.',
  })
}
