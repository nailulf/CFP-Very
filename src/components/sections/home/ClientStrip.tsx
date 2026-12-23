'use client';

import React from 'react';
import Image from 'next/image';
import { useLang } from '@/lib/lang-context';
import { translations } from '@/lib/translations';

/**
 * Organisations Very has worked with.
 *
 * The label is deliberately "Dipercaya oleh" / "Trusted by" rather than
 * "Klien": Bank Indonesia is a former employer, and calling it a client
 * would be a different — and inaccurate — claim.
 *
 * The lockups have very different proportions (Pinhome and Indolab Utama are
 * stacked marks, most others are wide horizontal lockups), so they are
 * balanced by eye per logo rather than forced to a single height — equal
 * heights would leave Bank Indonesia's wordmark tiny next to Pinhome's.
 */
const CLIENTS = [
  {
    name: 'Pinhome',
    src: '/images/logo-pinhome.png',
    width: 211,
    height: 206,
    className: 'h-[42px] w-auto',
  },
  {
    name: 'Bank Indonesia',
    src: '/images/logo-bank-indonesia.png',
    width: 2201,
    height: 697,
    className: 'h-[38px] w-auto',
  },
  {
    name: 'Indolab Utama',
    src: '/images/logo-indolab-utama.png',
    width: 336,
    height: 282,
    className: 'h-[52px] w-auto',
  },
  {
    name: 'Tokopedia',
    src: '/images/logo-tokopedia.png',
    width: 1112,
    height: 240,
    className: 'h-[30px] w-auto',
  },
  {
    name: 'Mayora',
    src: '/images/logo-mayora.png',
    width: 198,
    height: 39,
    className: 'h-[28px] w-auto',
  },
  {
    name: 'AIESEC',
    src: '/images/logo-aiesec.png',
    width: 1166,
    height: 180,
    className: 'h-[24px] w-auto',
  },
  {
    name: '@america',
    src: '/images/logo-america.png',
    width: 602,
    height: 285,
    className: 'h-[48px] w-auto',
  },
  {
    name: 'Universitas Sebelas Maret',
    src: '/images/logo-uns.png',
    width: 797,
    height: 300,
    className: 'h-[46px] w-auto',
  },
  {
    name: 'Clariant',
    src: '/images/logo-clariant.png',
    width: 460,
    height: 108,
    className: 'h-[30px] w-auto',
  },
];

/**
 * One set of logos. Wraps and centres by default; from md up it becomes
 * a single line, with trailing padding equal to the gap so two sets join
 * without a visible seam.
 */
const LogoList: React.FC<{ duplicate?: boolean }> = ({ duplicate }) => (
  <ul
    aria-hidden={duplicate}
    className={`${duplicate ? 'hidden md:motion-safe:flex' : 'flex'} max-w-3xl flex-wrap items-center justify-center gap-x-12 gap-y-6 list-none m-0 p-0 md:motion-safe:max-w-none md:motion-safe:shrink-0 md:motion-safe:flex-nowrap md:motion-safe:pr-12`}
  >
    {CLIENTS.map((c) => (
      <li key={c.name} className="shrink-0">
        {/* Greyscale keeps the strip from competing with the hero; colour
            returns on hover. Eager, because lazy loading would leave gaps as
            logos slide in from outside the clipped area. */}
        <Image
          src={c.src}
          alt={duplicate ? '' : c.name}
          width={c.width}
          height={c.height}
          loading="eager"
          className={`${c.className} object-contain grayscale opacity-70 transition duration-200 hover:grayscale-0 hover:opacity-100`}
        />
      </li>
    ))}
  </ul>
);

export const ClientStrip: React.FC = () => {
  const { lang } = useLang();
  const t = translations[lang].home.clients;

  // Symmetric padding: the hero photo bleeds to this section's top edge, so
  // without a matching pt- the logos hug the hero and float above a gap.
  return (
    <section className="bg-page-bg pt-16 pb-16 lg:pt-20 lg:pb-20" aria-label={t.label}>
      <div className="mx-auto w-full max-w-screen-xl px-5 sm:px-10 lg:px-20">
        <p className="mb-6 text-center font-mono text-[11px] font-bold uppercase tracking-[1.6px] text-subtle whitespace-nowrap">
          {t.label}
        </p>

        {/* From md up (which includes a phone's 980px "desktop site" view):
            slides endlessly, pausing on hover. Phones and visitors who prefer
            reduced motion get the static wrapped logos. */}
        <div className="md:motion-safe:overflow-hidden md:motion-safe:[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          <div className="flex justify-center md:motion-safe:w-max md:motion-safe:justify-start md:motion-safe:animate-marquee md:motion-safe:hover:[animation-play-state:paused]">
            <LogoList />
            <LogoList duplicate />
          </div>
        </div>
      </div>
    </section>
  );
};
