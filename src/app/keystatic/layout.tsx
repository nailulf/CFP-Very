import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

// robots.txt must not block /keystatic: crawlers have to open the page to see this.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function KeystaticLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
