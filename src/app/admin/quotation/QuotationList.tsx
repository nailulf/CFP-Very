'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Copy, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import type { QuotationStatus } from '@/lib/quotation/schema';
import { StatusBadge } from './StatusBadge';

export type QuotationSummary = {
  id: string;
  status: QuotationStatus;
  number: string;
  company: string;
  program: string;
  eventDate: string;
  total: string;
};

const iconButton =
  'inline-flex h-9 w-9 items-center justify-center rounded-md text-[#205781] hover:bg-[#E0EBF5] disabled:opacity-50';

export function QuotationList({
  initialQuotations,
  loadError,
}: {
  initialQuotations: QuotationSummary[];
  loadError: string | null;
}) {
  const [quotations, setQuotations] = useState(initialQuotations);
  const [error, setError] = useState(loadError);
  const [deleting, setDeleting] = useState<string | null>(null);

  const remove = async (q: QuotationSummary) => {
    const name = [q.number, q.company].filter(Boolean).join(' — ') || 'tanpa nomor';
    if (!confirm(`Hapus quotation ${name}? Tindakan ini tidak dapat dibatalkan.`)) return;
    setDeleting(q.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/quotation/${q.id}`, { method: 'DELETE' });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message);
      setQuotations((prev) => prev.filter((x) => x.id !== q.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus quotation.');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F7FA] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#205781] hover:underline">
          <ArrowLeft size={16} /> Dashboard
        </Link>
        <div className="mb-6 mt-3 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-[32px] font-extrabold tracking-[-0.8px] text-[#1A1918]">Quotation</h1>
          <Link
            href="/admin/quotation/new"
            className="inline-flex h-11 items-center rounded-full bg-[#205781] px-6 text-[15px] font-semibold text-white hover:bg-[#153A56]"
          >
            <Plus size={18} className="mr-2" /> Buat quotation
          </Link>
        </div>

        {error && (
          <p role="alert" className="mb-4 rounded-2xl bg-[#FFF0EB] px-5 py-3 text-sm text-[#8C1C00]">{error}</p>
        )}

        <div className="overflow-x-auto rounded-2xl border border-[#E0EBF5] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          {quotations.length === 0 ? (
            !loadError && (
              <p className="p-10 text-center text-[15px] text-[#666666]">
                Belum ada quotation. Klik “Buat quotation” untuk mulai dari template.
              </p>
            )
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E0EBF5] text-[#666666]">
                <tr>
                  {['Nomor', 'Perusahaan', 'Program', 'Tanggal training'].map((label) => (
                    <th key={label} className="px-4 py-3 font-semibold">{label}</th>
                  ))}
                  <th className="px-4 py-3 text-right font-semibold">Biaya</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3"><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody>
                {quotations.map((q) => (
                  <tr key={q.id} className="border-b border-[#E0EBF5] last:border-0">
                    <td className="whitespace-nowrap px-4 py-3">
                      <Link href={`/admin/quotation/${q.id}`} className="font-semibold text-[#205781] hover:underline">
                        {q.number || 'Tanpa nomor'}
                      </Link>
                    </td>
                    <td className="px-4 py-3">{q.company || '—'}</td>
                    <td className="px-4 py-3">{q.program || '—'}</td>
                    <td className="whitespace-nowrap px-4 py-3">{q.eventDate || '—'}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">{q.total}</td>
                    <td className="px-4 py-3"><StatusBadge status={q.status} /></td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <Link href={`/admin/quotation/${q.id}`} className={iconButton} aria-label={`Ubah ${q.number}`} title="Ubah">
                        <Pencil size={16} />
                      </Link>
                      <Link href={`/admin/quotation/new?from=${q.id}`} className={iconButton} aria-label={`Duplikat ${q.number}`} title="Duplikat">
                        <Copy size={16} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => remove(q)}
                        disabled={deleting === q.id}
                        className={`${iconButton} text-[#8C1C00] hover:bg-[#FFF0EB]`}
                        aria-label={`Hapus ${q.number}`}
                        title="Hapus"
                      >
                        {deleting === q.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
