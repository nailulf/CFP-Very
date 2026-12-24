import { renderShareCard } from '@/lib/share-card'

// Share card for the corporate training page.
export const alt = 'Teman Tumbuh — In House Training Keuangan Pribadi Karyawan'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  return renderShareCard({
    label: 'IN HOUSE TRAINING',
    headline: 'Pelatihan Keuangan Karyawan',
    text: 'Online atau tatap muka, bersama trainer CFP® dari Teman Tumbuh.',
  })
}
