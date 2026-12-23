'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { useLang } from '@/lib/lang-context';
import { translations } from '@/lib/translations';

/**
 * Mayar's own payment page, shown over the booking page. Purely presentation:
 * closing it, or anything that happens inside it, never counts as a payment.
 */
export function PaymentOverlay({ url, onClose }: { url: string; onClose: () => void }) {
  const { lang } = useLang();
  const t = translations[lang].konsultasi.booking.payment;
  const dialog = useRef<HTMLDialogElement>(null);
  const [loading, setLoading] = useState(true);
  // Never frame anything but a secure page.
  const safe = url.startsWith('https://');

  useEffect(() => {
    dialog.current?.showModal(); // native modal: traps focus, blocks the page behind
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="payment-overlay-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-white p-0 text-dark backdrop:bg-navy/70 sm:m-auto sm:h-[min(860px,92dvh)] sm:w-[520px] sm:rounded-2xl"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-light-blue py-1.5 pl-5 pr-2">
          <h2 id="payment-overlay-title" className="text-[18px] font-semibold">{t.title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="flex h-11 w-11 items-center justify-center rounded-full text-muted outline-none hover:bg-tint-blue focus-visible:ring-2 focus-visible:ring-amber"
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <div className="relative min-h-0 flex-1">
          {safe && loading && (
            <p role="status" className="absolute inset-0 flex items-center justify-center gap-3 text-[15px] text-muted">
              <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />{t.loading}
            </p>
          )}
          {safe && (
            <iframe
              src={url}
              title={t.frameTitle}
              allow="payment; clipboard-write"
              onLoad={() => setLoading(false)}
              className="relative h-full w-full border-0"
            />
          )}
        </div>
        {/* A page can't detect that a frame was blocked, so the way out is always here. */}
        <p className="border-t border-light-blue px-5 pb-[max(4px,env(safe-area-inset-bottom))] pt-1 text-center text-[13px] text-muted">
          {t.notShowing}{' '}
          <a href={url} className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-2">{t.openFull}</a>
        </p>
      </div>
    </dialog>
  );
}
