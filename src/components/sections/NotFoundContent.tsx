'use client';

import Link from 'next/link';
import { useLang } from '@/lib/lang-context';
import { translations } from '@/lib/translations';

export function NotFoundContent() {
  const { lang } = useLang();
  const t = translations[lang].notFound;

  return (
    <section className="flex min-h-screen items-center justify-center bg-page-bg px-5 pt-28 pb-20">
      <div className="w-full max-w-xl rounded-2xl border border-light-blue bg-white p-7 text-center shadow-[0_2px_8px_rgba(0,0,0,0.04)] sm:p-10">
        <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[1.5px] text-primary">{t.overline}</p>
        <h1 className="mb-3 text-[32px] font-extrabold leading-[1.15] tracking-[-0.8px] text-dark">{t.title}</h1>
        <p className="mb-7 text-[15px] font-medium text-muted">{t.body}</p>
        <Link
          href="/"
          className="inline-flex rounded-full bg-gradient-to-b from-primary to-teal px-6 py-3 font-semibold text-white"
        >
          {t.home}
        </Link>
        <ul className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-3 border-t border-light-blue pt-7">
          {t.links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="text-[14px] font-medium text-primary hover:underline">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
