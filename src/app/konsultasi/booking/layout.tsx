import type { Metadata } from 'next';

// Booking and payment-status pages belong to one customer: keep them out of search.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function BookingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
