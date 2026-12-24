import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { canUseKeystatic } from '@/lib/keystatic-access'

export const dynamic = 'force-dynamic'

// robots.txt must not block /keystatic: crawlers have to open the page to see this.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default async function KeystaticLayout({ children }: { children: React.ReactNode }) {
  if (!(await canUseKeystatic())) redirect('/admin/login?next=/keystatic')
  return <>{children}</>
}
