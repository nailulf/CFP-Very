'use client';
import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLang } from '@/lib/lang-context';
import { translations } from '@/lib/translations';
import { addMonths, monthCells } from './lib/availability';

type Props = {
  /** Dates open for booking; a date with no slots left is shown as full. */
  dates: string[];
  slotsByDate: Record<string, string[]>;
  date: string;
  timeSlot: string;
  onChange: (patch: { date?: string; timeSlot?: string }) => void;
};

// Any Monday-first week, used only to get localized weekday names.
const WEEK = ['2024-01-01', '2024-01-02', '2024-01-03', '2024-01-04', '2024-01-05', '2024-01-06', '2024-01-07'];

const heading = 'text-[13px] font-semibold text-[#3A5A70]';
const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-amber';
const navButton = `flex items-center justify-center w-11 h-11 rounded-full border border-light-blue text-primary transition enabled:hover:bg-light-blue disabled:opacity-30 ${focusRing}`;

export function SchedulePicker({ dates, slotsByDate, date, timeSlot, onChange }: Props) {
  const { lang } = useLang();
  const t = translations[lang].konsultasi.booking.schedule;
  const hasSlots = (d: string) => (slotsByDate[d]?.length ?? 0) > 0;
  const [month, setMonth] = useState(() => (date || dates.find(hasSlots) || dates[0] || '').slice(0, 7));

  if (dates.length === 0) {
    return (
      <>
        <p className={`${heading} mb-1.5`}>{t.dateLabel}</p>
        <p className="text-[15px] text-muted">{t.empty}</p>
      </>
    );
  }

  const format = (iso: string, options: Intl.DateTimeFormatOptions) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', {
      ...options,
      timeZone: 'UTC',
    });
  const longDate = (iso: string) =>
    format(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const open = new Set(dates);
  const slots = slotsByDate[date] ?? [];

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className={heading}>{t.dateLabel}</p>
          <p aria-live="polite" className="text-[18px] font-semibold text-dark">
            {format(`${month}-01`, { month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" aria-label={t.prevMonth} disabled={month <= dates[0].slice(0, 7)} onClick={() => setMonth(addMonths(month, -1))} className={navButton}>
            <ChevronLeft size={18} />
          </button>
          <button type="button" aria-label={t.nextMonth} disabled={month >= dates[dates.length - 1].slice(0, 7)} onClick={() => setMonth(addMonths(month, 1))} className={navButton}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {WEEK.map((d) => (
          <span key={d} aria-hidden="true" className="pb-1 text-center font-mono text-[11px] font-bold uppercase text-muted">
            {format(d, { weekday: 'short' })}
          </span>
        ))}
        {monthCells(month).map((d, i) => {
          if (!d) return <span key={`blank-${i}`} />;
          const available = open.has(d) && hasSlots(d);
          const full = open.has(d) && !available;
          const selected = d === date;
          const look = selected
            ? 'bg-primary text-white font-semibold'
            : available
              ? 'bg-tint-blue text-primary font-semibold hover:bg-tint-blue-2'
              : full
                ? 'border border-light-blue text-subtle line-through'
                : 'text-subtle opacity-60';
          return (
            <button
              key={d}
              type="button"
              disabled={!available}
              aria-pressed={selected}
              aria-label={`${longDate(d)} — ${available ? t.available : full ? t.full : t.closed}`}
              onClick={() => onChange({ date: d, timeSlot: '' })}
              className={`h-11 rounded-[10px] text-[15px] tabular-nums transition ${look} ${focusRing}`}
            >
              {Number(d.slice(8))}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-[13px] text-muted">
        <span className="flex items-center gap-2"><i className="w-4 h-4 rounded bg-tint-blue-2" />{t.available}</span>
        <span className="flex items-center gap-2"><i className="w-4 h-4 rounded border border-subtle" /><span className="line-through">{t.full}</span></span>
      </div>

      <div className="mt-6 pt-5 border-t border-light-blue">
        <p className={heading}>{t.timeLabel}</p>
        {!date ? (
          <p className="mt-1 text-[15px] text-muted">{t.pickDate}</p>
        ) : (
          <>
            <p className="mb-3 text-[18px] font-semibold text-dark">{longDate(date)}</p>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {slots.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={timeSlot === s}
                  onClick={() => onChange({ timeSlot: s })}
                  className={`h-11 rounded-[10px] border font-mono text-[15px] font-semibold tabular-nums transition ${timeSlot === s ? 'bg-primary text-white border-primary' : 'bg-white border-light-blue text-primary hover:bg-tint-blue'} ${focusRing}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
