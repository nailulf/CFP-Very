'use client';

import { usePathname } from 'next/navigation';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { BookingHeader } from './BookingHeader';
import { LanguageProvider } from '@/lib/lang-context';

const HIDDEN_PREFIXES = ['/admin', '/keystatic'];
// Booking and payment keep only a slim header, so nothing pulls the customer away mid-order.
const BOOKING_PREFIX = '/konsultasi/booking';

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const hide = HIDDEN_PREFIXES.some((p) => pathname.startsWith(p));

  return (
    <LanguageProvider>
      {hide ? (
        <main className="min-h-screen">{children}</main>
      ) : pathname.startsWith(BOOKING_PREFIX) ? (
        <>
          <BookingHeader />
          {children}
        </>
      ) : (
        <>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
        </>
      )}
    </LanguageProvider>
  );
}
