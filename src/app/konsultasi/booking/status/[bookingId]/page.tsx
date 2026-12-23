import React from 'react';
import { Metadata } from 'next';
import StatusClient from './StatusClient';
import { getPaymentDisplay } from '@/lib/konsultasi-payment';
import { RETURNED_PARAM } from '@/lib/konsultasi-payment-window';
import { getAvailabilityConfig } from '@/lib/settings-store';

export const metadata: Metadata = {
  title: 'Status Booking Konsultasi',
  description: 'Cek status pembayaran dan jadwal sesi konsultasi keuanganmu.',
};

export const dynamic = 'force-dynamic';

export default async function BookingStatusPage({
  params,
  searchParams,
}: {
  params: Promise<{ bookingId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { bookingId } = await params;
  const { slotMinutes } = await getAvailabilityConfig();
  // Mayar may add its own query to the return link, so only the key counts.
  const returned = RETURNED_PARAM in (await searchParams);
  return (
    <main className="flex min-h-[calc(100dvh-65px)] flex-col bg-page-bg pt-6 sm:pt-8">
      <StatusClient
        bookingId={bookingId}
        whatsappUrl={getPaymentDisplay().whatsappUrl}
        returned={returned}
        durationMinutes={slotMinutes}
      />
    </main>
  );
}
