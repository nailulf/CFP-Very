'use client';
import React from 'react';
import { Container } from '@/components/ui/Container';
import { useLang } from '@/lib/lang-context';
import { translations } from '@/lib/translations';

export const AlurKonsultasi: React.FC = () => {
  const { lang } = useLang();
  const t = translations[lang].konsultasi.journey;
  return (
    <section className="bg-page-bg py-20">
      <Container>
        <h2 className="text-3xl font-extrabold text-dark tracking-[-0.8px] mb-3 max-w-2xl">{t.title}</h2>
        <p className="text-muted max-w-2xl">{t.subtitle}</p>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          {t.items.map((it) => (
            <li key={it.week} className="bg-white rounded-2xl border border-light-blue shadow-[0_2px_8px_rgba(0,0,0,0.04)] p-7">
              <p className="font-mono text-[11px] font-bold tracking-[1.5px] uppercase text-primary mb-4">{it.week}</p>
              <h3 className="text-[18px] font-semibold text-dark mb-2">{it.title}</h3>
              <p className="text-[15px] text-muted leading-relaxed">{it.desc}</p>
            </li>
          ))}
        </ol>
        <p className="text-[15px] text-muted mt-8 max-w-2xl">{t.note} {t.starterNote}</p>
      </Container>
    </section>
  );
};
