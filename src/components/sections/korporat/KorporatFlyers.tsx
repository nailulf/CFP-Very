'use client';
import React, { useState } from 'react';
import Image from 'next/image';
import { Maximize2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { useLang } from '@/lib/lang-context';
import { translations } from '@/lib/translations';

/**
 * Flyers of webinars and training sessions, indexed to match
 * korporat.flyers.items in translations.ts one-for-one.
 *
 * Kept apart from KorporatGallery: its square crop would cut a portrait flyer,
 * and here the title, organiser and topics are repeated as real text so search
 * engines can read them.
 *
 * Before adding a flyer, remove meeting IDs, passcodes and the names or
 * numbers of client contacts from the image.
 */
const FLYERS = [
  { src: '/images/flyers/bank-indonesia-webinar-2026.jpg', width: 1200, height: 1600 },
  { src: '/images/flyers/clariant-training-2026.jpg', width: 1200, height: 2133 },
  { src: '/images/flyers/frugal-parenting-webinar-2026.jpg', width: 1080, height: 1350 },
];

export const KorporatFlyers: React.FC = () => {
  const { lang } = useLang();
  const t = translations[lang].korporat.flyers;
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="bg-white py-20 lg:py-28">
      <div className="mx-auto w-full max-w-screen-xl px-5 sm:px-10 lg:px-20">
        <div className="max-w-[660px] mx-auto text-center mb-10 lg:mb-12">
          <p className="font-mono text-[11px] font-bold tracking-[1.5px] text-primary uppercase mb-4">{t.eyebrow}</p>
          <h2 className="text-[26px] lg:text-[34px] font-extrabold leading-[1.16] tracking-[-0.9px] text-navy text-balance">
            {t.title}
          </h2>
          <p className="text-[17px] leading-[1.65] text-muted text-balance mt-4">{t.subtitle}</p>
        </div>

        {/* Phones: thumbnail beside the text, so three flyers stay scannable. */}
        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-5 lg:gap-6 list-none m-0 p-0">
          {t.items.map((item, i) => (
            <li
              key={item.title}
              className="flex sm:flex-col rounded-2xl border border-light-blue bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpen(i)}
                aria-label={`${t.enlarge}: ${item.title}`}
                className="group relative flex-none w-[124px] sm:w-full sm:aspect-[4/5] cursor-zoom-in overflow-hidden bg-tint-blue focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-amber"
              >
                <Image
                  src={FLYERS[i].src}
                  alt={`Flyer ${item.title} — ${item.organizer}`}
                  fill
                  sizes="(min-width: 1280px) 360px, (min-width: 640px) 33vw, 124px"
                  className="object-cover object-top transition-transform duration-300 motion-safe:group-hover:scale-[1.02]"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-1.5 bottom-1.5 sm:right-2.5 sm:bottom-2.5 flex items-center justify-center w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-white text-navy shadow-[0_2px_12px_rgba(0,0,0,0.04)]"
                >
                  <Maximize2 size={16} />
                </span>
              </button>

              <div className="flex flex-col gap-1.5 min-w-0 p-4 lg:p-6">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.5px] text-primary">
                  {item.format} · {item.date}
                </p>
                <h3 className="text-[15px] lg:text-[18px] font-extrabold leading-[1.3] tracking-[-0.3px] text-navy">
                  {item.title}
                </h3>
                <p className="text-[13px] font-semibold text-dark">{item.organizer}</p>
                <p className="text-[13px] lg:text-[15px] leading-[1.55] text-muted">{item.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <Modal isOpen={open !== null} onClose={() => setOpen(null)} title={open !== null ? t.items[open].organizer : ''}>
        {open !== null && (
          <Image
            src={FLYERS[open].src}
            alt={`Flyer ${t.items[open].title} — ${t.items[open].organizer}`}
            width={FLYERS[open].width}
            height={FLYERS[open].height}
            sizes="(min-width: 640px) 464px, 90vw"
            className="block mx-auto w-auto h-auto max-w-full max-h-[70vh] rounded-lg"
          />
        )}
      </Modal>
    </section>
  );
};
