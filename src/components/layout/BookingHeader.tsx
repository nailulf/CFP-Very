'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { useLang } from '@/lib/lang-context';
import { translations } from '@/lib/translations';

export const BookingHeader: React.FC = () => {
  const { lang } = useLang();
  const t = translations[lang].konsultasi.booking;

  return (
    <header className="bg-cream border-b border-light-blue">
      <div className="mx-auto flex h-16 w-full max-w-[1160px] items-center justify-between gap-3 px-5">
        <Link href="/" className="inline-flex items-center gap-2.5 text-[20px] font-bold tracking-[-0.5px] text-dark">
          <Image src="/icon_1.png" alt="" width={192} height={192} className="hidden h-8 w-8 rounded-md object-cover sm:block" priority />
          Teman Tumbuh
        </Link>
        <div className="flex items-center gap-2 sm:gap-4">
          <LanguageSwitcher />
          <a
            href="https://wa.me/6281806484635"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.help}
            className="inline-flex h-11 min-w-11 items-center justify-center gap-2 text-[14px] font-medium text-primary hover:text-navy"
          >
            <MessageCircle size={20} aria-hidden="true" />
            <span className="hidden sm:inline">{t.help}</span>
          </a>
        </div>
      </div>
    </header>
  );
};
