'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown, ArrowLeft, ArrowUp, Download, Loader2, Plus, RotateCcw, Save, Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  checkQuotation, exportFileName, tokenValues, totalMinutes, totals,
} from '@/lib/quotation/document';
import { formatRupiah, syncNumberToDate, timeRange } from '@/lib/quotation/format';
import {
  TAX_MODES, type QuotationData, type QuotationStatus, type TaxMode,
} from '@/lib/quotation/schema';
import {
  OFFER_TERMS, OPENING, PAYMENT_TERMS, PROFILE, RUNDOWN_TEMPLATES,
} from '@/lib/quotation/template';
import { ListTextarea } from './ListTextarea';
import type { PaymentOption } from './payment-options';
import { QuotationPreview } from './QuotationPreview';
import { StatusBadge } from './StatusBadge';

const TAX_LABELS: Record<TaxMode, string> = {
  neto: 'Neto — pajak ditanggung klien (gross-up)',
  bruto: 'Bruto — pajak dipotong dari harga',
  tanpa: 'Tanpa PPh',
};

type Busy = 'save' | 'pdf' | 'docx' | null;

const inputClass =
  'w-full h-11 rounded-[10px] border border-[#CBDCEA] bg-white px-3 text-sm text-[#1A1918] focus:outline-none focus:ring-2 focus:ring-[#205781]';
const areaClass = `${inputClass.replace('h-11 ', '')} py-2.5 leading-relaxed`;
const iconButton =
  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[#205781] hover:bg-[#E0EBF5] disabled:opacity-30 disabled:hover:bg-transparent';
const textButton =
  'inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#205781] hover:underline';
const grid = 'grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-start';

function move<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

export function QuotationEditor({
  initialData,
  initialId,
  initialStatus = 'Draft',
  paymentOptions,
  notice = null,
}: {
  initialData: QuotationData;
  initialId?: string;
  initialStatus?: QuotationStatus;
  paymentOptions: PaymentOption[];
  notice?: string | null;
}) {
  const [data, setData] = useState(initialData);
  const [savedData, setSavedData] = useState(initialData);
  const [id, setId] = useState(initialId);
  const [status, setStatus] = useState(initialStatus);
  const [busy, setBusy] = useState<Busy>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    notice ? { ok: false, text: notice } : null,
  );

  const { errors, warnings } = useMemo(() => checkQuotation(data), [data]);
  const money = totals(data);
  const dirty = data !== savedData;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = <K extends keyof QuotationData>(key: K, value: QuotationData[K]) =>
    setData((prev) => ({ ...prev, [key]: value }));
  const setRow = <K extends 'rundown' | 'packages' | 'profile'>(
    key: K,
    index: number,
    patch: Partial<QuotationData[K][number]>,
  ) =>
    setData((prev) => ({
      ...prev,
      [key]: prev[key].map((row, i) => (i === index ? { ...row, ...patch } : row)),
    }));
  const removeRow = (key: 'rundown' | 'packages' | 'profile', index: number) =>
    setData((prev) => ({ ...prev, [key]: (prev[key] as unknown[]).filter((_, i) => i !== index) }));

  const text = (key: 'number' | 'company' | 'picTeam' | 'picName' | 'programTitle' | 'programName'
    | 'format' | 'participants' | 'facilitator' | 'rundownNote' | 'profileNote' | 'taxArticle',
  placeholder?: string) => (
    <input value={data[key]} placeholder={placeholder} onChange={(e) => set(key, e.target.value)} className={inputClass} />
  );

  const changeTaxMode = (mode: TaxMode) =>
    setData((prev) => ({
      ...prev,
      taxMode: mode,
      // Follow the new scheme's wording unless the admin has rewritten the terms.
      paymentTerms: prev.paymentTerms === PAYMENT_TERMS[prev.taxMode] ? PAYMENT_TERMS[mode] : prev.paymentTerms,
    }));

  const applyRundown = (templateId: string) => {
    const template = RUNDOWN_TEMPLATES.find((t) => t.id === templateId);
    if (!template) return;
    const untouched = data.rundown.length === 0
      || RUNDOWN_TEMPLATES.some((t) => JSON.stringify(t.rows) === JSON.stringify(data.rundown));
    if (!untouched && !confirm('Ganti rundown yang sudah diubah dengan template ini?')) return;
    set('rundown', template.rows.map((r) => ({ ...r })));
  };

  const save = async (nextStatus: QuotationStatus) => {
    setBusy('save');
    setMessage(null);
    const snapshot = data;
    try {
      const res = await fetch('/api/admin/quotation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: nextStatus, data: snapshot }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message);
      setSavedData(snapshot);
      setStatus(nextStatus);
      if (!id) {
        setId(body.id);
        // Reloading now opens the saved quotation instead of a new one.
        window.history.replaceState(null, '', `/admin/quotation/${body.id}`);
      }
      setMessage({ ok: true, text: nextStatus === 'Draft' ? 'Draft tersimpan.' : 'Tersimpan sebagai final.' });
    } catch (err) {
      setMessage({ ok: false, text: err instanceof Error ? err.message : 'Gagal menyimpan.' });
    } finally {
      setBusy(null);
    }
  };

  const download = async (format: 'pdf' | 'docx') => {
    setBusy(format);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/quotation/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format, data }),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement('a');
      a.href = url;
      a.download = exportFileName(data, format);
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (err) {
      setMessage({ ok: false, text: err instanceof Error ? err.message : 'Gagal mengunduh.' });
    } finally {
      setBusy(null);
    }
  };

  const spinner = <Loader2 size={16} className="mr-2 animate-spin" />;

  return (
    <div className="min-h-screen bg-[#F0F7FA]">
      <div className="top-0 z-10 border-b border-[#E0EBF5] bg-white sm:sticky">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/admin/quotation"
              aria-label="Kembali ke daftar quotation"
              className={iconButton}
              onClick={(e) => {
                if (dirty && !confirm('Perubahan belum disimpan. Tinggalkan halaman ini?')) e.preventDefault();
              }}
            >
              <ArrowLeft size={20} />
            </Link>
            <h1 className="truncate text-lg font-semibold text-[#1A1918]">{data.company || 'Quotation baru'}</h1>
            <StatusBadge status={status} />
            {dirty && <span className="text-[13px] text-[#666666]">Belum disimpan</span>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="ghost" disabled={busy !== null || errors.length > 0} onClick={() => download('docx')}>
              {busy === 'docx' ? spinner : <Download size={16} className="mr-2" />} Word
            </Button>
            <Button size="sm" variant="ghost" disabled={busy !== null || errors.length > 0} onClick={() => download('pdf')}>
              {busy === 'pdf' ? spinner : <Download size={16} className="mr-2" />} PDF
            </Button>
            <Button size="sm" variant="outline" disabled={busy !== null} onClick={() => save('Draft')}>
              {busy === 'save' ? spinner : <Save size={16} className="mr-2" />} Simpan draft
            </Button>
            <Button size="sm" disabled={busy !== null || errors.length > 0} onClick={() => save('Final')}>
              Simpan final
            </Button>
          </div>
        </div>
        {message && (
          <p
            role={message.ok ? 'status' : 'alert'}
            className={`px-4 py-2 text-sm sm:px-6 ${message.ok ? 'bg-[#E8F5EE] text-[#1B7A3F]' : 'bg-[#FFF0EB] text-[#8C1C00]'}`}
          >
            {message.text}
          </p>
        )}
      </div>

      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start xl:grid-cols-[minmax(0,1fr)_460px]">
        <div className="min-w-0 space-y-5">
          {(errors.length > 0 || warnings.length > 0) && (
            <div className="rounded-2xl bg-[#FFF8E1] px-5 py-4 text-sm text-[#1A1918]">
              {errors.length > 0 && (
                <>
                  <p className="font-semibold">Lengkapi sebelum mengunduh (draft tetap bisa disimpan):</p>
                  <ul className="mt-1 list-disc pl-5">{errors.map((e) => <li key={e}>{e}</li>)}</ul>
                </>
              )}
              {warnings.length > 0 && (
                <>
                  <p className={`font-semibold ${errors.length > 0 ? 'mt-3' : ''}`}>Periksa kembali:</p>
                  <ul className="mt-1 list-disc pl-5">{warnings.map((w) => <li key={w}>{w}</li>)}</ul>
                </>
              )}
            </div>
          )}

          <Section title="Klien & quotation">
            <div className={grid}>
              <Field label="Nama perusahaan">{text('company', 'PT Contoh Indonesia')}</Field>
              <Field label="Tim / divisi penerima">{text('picTeam', 'Tim Human Resources')}</Field>
              <Field label="Nama PIC utama" hint="Sertakan sapaan, misalnya Ibu Widia">{text('picName', 'Ibu Widia')}</Field>
              <Field label="Nomor quotation">{text('number')}</Field>
              <Field label="Tanggal quotation">
                <input
                  type="date"
                  value={data.date}
                  onChange={(e) => {
                    const date = e.target.value;
                    setData((prev) => ({ ...prev, date, number: syncNumberToDate(prev.number, date) }));
                  }}
                  className={inputClass}
                />
              </Field>
              <Field label="Masa berlaku (hari)">
                <NumberInput value={data.validityDays} max={999} onChange={(v) => set('validityDays', v)} />
              </Field>
              <Field label="Batas konfirmasi klien">
                <input type="date" value={data.confirmBy} onChange={(e) => set('confirmBy', e.target.value)} className={inputClass} />
              </Field>
            </div>
          </Section>

          <Section title="Training">
            <div className={grid}>
              <Field label="Nama program / tema">{text('programName', 'Basic Financial Management Seminar')}</Field>
              <Field label="Jenis program">{text('programTitle')}</Field>
              <Field label="Tanggal training">
                <input type="date" value={data.eventDate} onChange={(e) => set('eventDate', e.target.value)} className={inputClass} />
              </Field>
              <Field
                label="Jam mulai (WIB)"
                hint={data.startTime ? `Berlangsung ${timeRange(data.startTime, 0, totalMinutes(data))}, mengikuti rundown` : ''}
              >
                <input type="time" value={data.startTime} onChange={(e) => set('startTime', e.target.value)} className={inputClass} />
              </Field>
              <Field label="Peserta">{text('participants')}</Field>
              <Field label="Batas maksimal peserta" hint="Lebih dari ini dikuotasi terpisah">
                <NumberInput value={data.maxParticipants} max={100000} onChange={(v) => set('maxParticipants', v)} />
              </Field>
              <Field label="Format & lokasi">{text('format')}</Field>
              <Field label="Fasilitator">{text('facilitator')}</Field>
            </div>
            <Group label="Materi / tema training" hint="Enter melanjutkan daftar. Tab membuat sub-poin.">
              <ListTextarea label="Materi / tema training" value={data.material} rows={6} className={areaClass} onChange={(v) => set('material', v)} />
            </Group>
          </Section>

          <Section title="Rundown">
            <Field label="Mulai dari template">
              <select value="" onChange={(e) => applyRundown(e.target.value)} className={inputClass}>
                <option value="">Pilih template…</option>
                {RUNDOWN_TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
            </Field>
            <ol className="space-y-2">
              {data.rundown.map((row, i) => {
                const from = data.rundown.slice(0, i).reduce((sum, r) => sum + r.minutes, 0);
                return (
                  <li key={i} className="flex flex-wrap items-center gap-2 border-b border-[#E0EBF5] pb-2 sm:flex-nowrap sm:border-0 sm:pb-0">
                    <span className="w-full shrink-0 font-mono text-xs text-[#666666] sm:w-[98px]">
                      {data.startTime ? timeRange(data.startTime, from, from + row.minutes) : '—'}
                    </span>
                    <textarea
                      aria-label={`Agenda baris ${i + 1}`}
                      value={row.agenda}
                      rows={1}
                      onChange={(e) => setRow('rundown', i, { agenda: e.target.value.replace(/\n/g, ' ') })}
                      className={`${areaClass} field-sizing-content resize-none min-w-0 basis-full sm:flex-1 sm:basis-0`}
                    />
                    <div className="w-[72px] shrink-0">
                      <NumberInput label={`Durasi baris ${i + 1} (menit)`} value={row.minutes} max={1440} onChange={(minutes) => setRow('rundown', i, { minutes })} />
                    </div>
                    <span className="text-xs text-[#666666]">mnt</span>
                    <div className="ml-auto flex">
                      <button type="button" aria-label={`Naikkan baris ${i + 1}`} disabled={i === 0} onClick={() => set('rundown', move(data.rundown, i, i - 1))} className={iconButton}><ArrowUp size={16} /></button>
                      <button type="button" aria-label={`Turunkan baris ${i + 1}`} disabled={i === data.rundown.length - 1} onClick={() => set('rundown', move(data.rundown, i, i + 1))} className={iconButton}><ArrowDown size={16} /></button>
                      <button type="button" aria-label={`Hapus baris ${i + 1}`} onClick={() => removeRow('rundown', i)} className={iconButton}><Trash2 size={16} /></button>
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="flex items-center justify-between">
              <AddButton onClick={() => set('rundown', [...data.rundown, { agenda: '', minutes: 15 }])} disabled={data.rundown.length >= 40}>Tambah baris</AddButton>
              <span className="text-sm font-semibold text-[#1A1918]">Total {totalMinutes(data)} menit</span>
            </div>
            <Field label="Catatan rundown">{text('rundownNote')}</Field>
          </Section>

          <Section title="Biaya program">
            {data.packages.map((p, i) => (
              <div key={i} className="space-y-4 border-b border-[#E0EBF5] pb-5">
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <Field label={`Paket ${i + 1}`}>
                      <input value={p.name} onChange={(e) => setRow('packages', i, { name: e.target.value })} className={inputClass} />
                    </Field>
                  </div>
                  {data.packages.length > 1 && (
                    <button type="button" aria-label={`Hapus paket ${i + 1}`} onClick={() => removeRow('packages', i)} className={`${iconButton} mb-1`}><Trash2 size={16} /></button>
                  )}
                </div>
                <div className={grid}>
                  <Field label="Harga (Rp)"><PriceInput value={p.price} onChange={(price) => setRow('packages', i, { price })} /></Field>
                  <Field label="Volume">
                    <input value={p.volume} onChange={(e) => setRow('packages', i, { volume: e.target.value })} className={inputClass} />
                  </Field>
                </div>
                <Group label="Ruang lingkup">
                  <ListTextarea label={`Ruang lingkup paket ${i + 1}`} value={p.scope} rows={5} className={areaClass} onChange={(scope) => setRow('packages', i, { scope })} />
                </Group>
              </div>
            ))}
            <div className="flex items-center justify-between">
              <AddButton onClick={() => set('packages', [...data.packages, { name: '', scope: '', volume: '', price: 0 }])} disabled={data.packages.length >= 20}>Tambah paket</AddButton>
              <span className="text-sm font-semibold text-[#1A1918]">Total {formatRupiah(money.price)}</span>
            </div>
          </Section>

          <Section title="Pembayaran & pajak">
            <div className={grid}>
              <Field label="Skema pajak">
                <select value={data.taxMode} onChange={(e) => changeTaxMode(e.target.value as TaxMode)} className={inputClass}>
                  {TAX_MODES.map((mode) => <option key={mode} value={mode}>{TAX_LABELS[mode]}</option>)}
                </select>
              </Field>
              <Field label="Jatuh tempo (hari setelah kegiatan)">
                <NumberInput value={data.paymentDueDays} max={999} onChange={(v) => set('paymentDueDays', v)} />
              </Field>
              {data.taxMode !== 'tanpa' && (
                <>
                  <Field label="PPh Pasal">{text('taxArticle')}</Field>
                  <Field label="Tarif PPh (%)">
                    <NumberInput value={data.taxPercent} max={50} decimal onChange={(v) => set('taxPercent', v)} />
                  </Field>
                </>
              )}
            </div>
            <p className="text-sm text-[#666666]">
              Klien mentransfer <strong className="text-[#1A1918]">{formatRupiah(money.transfer)}</strong>
              {data.taxMode !== 'tanpa' && <> dan menyetor PPh {formatRupiah(money.tax)}</>}.
            </p>
            <Group label="Ketentuan pembayaran & pajak" action={<ResetButton onClick={() => set('paymentTerms', PAYMENT_TERMS[data.taxMode])} show={data.paymentTerms !== PAYMENT_TERMS[data.taxMode]} />}>
              <ListTextarea label="Ketentuan pembayaran & pajak" value={data.paymentTerms} rows={8} className={areaClass} onChange={(v) => set('paymentTerms', v)} />
            </Group>
            <Field label="Metode pembayaran">
              <select
                value={paymentOptions.findIndex((o) => o.number === data.payment.number && o.bank === data.payment.bank)}
                onChange={(e) => {
                  const option = paymentOptions[Number(e.target.value)];
                  if (option) set('payment', option);
                }}
                className={inputClass}
              >
                <option value={-1} disabled>Rekening lain (isi di bawah)</option>
                {paymentOptions.map((o, i) => <option key={o.number} value={i}>{o.bank} — {o.number}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {([['bank', 'Bank / e-wallet'], ['number', 'Nomor rekening'], ['holder', 'Atas nama']] as const).map(([key, label]) => (
                <Field key={key} label={label}>
                  <input value={data.payment[key]} onChange={(e) => set('payment', { ...data.payment, [key]: e.target.value })} className={inputClass} />
                </Field>
              ))}
            </div>
          </Section>

          <Section title="Ketentuan penawaran">
            <Group label="Daftar ketentuan" action={<ResetButton onClick={() => set('offerTerms', OFFER_TERMS)} show={data.offerTerms !== OFFER_TERMS} />}>
              <ListTextarea label="Daftar ketentuan" value={data.offerTerms} rows={10} className={areaClass} onChange={(v) => set('offerTerms', v)} />
            </Group>
          </Section>

          <Section title="Profil singkat">
            <div className="flex justify-end empty:hidden">
              <ResetButton onClick={() => set('profile', PROFILE.map((r) => ({ ...r })))} show={JSON.stringify(data.profile) !== JSON.stringify(PROFILE)} />
            </div>
            {data.profile.map((row, i) => (
              <div key={i} className="flex flex-wrap items-start gap-2 sm:flex-nowrap">
                <input aria-label={`Judul profil ${i + 1}`} value={row.label} onChange={(e) => setRow('profile', i, { label: e.target.value })} className={`${inputClass} sm:w-40 sm:shrink-0`} />
                <textarea aria-label={`Isi profil ${i + 1}`} value={row.value} rows={1} onChange={(e) => setRow('profile', i, { value: e.target.value })} className={`${areaClass} field-sizing-content min-w-0 flex-1`} />
                <button type="button" aria-label={`Hapus profil ${i + 1}`} onClick={() => removeRow('profile', i)} className={iconButton}><Trash2 size={16} /></button>
              </div>
            ))}
            <AddButton onClick={() => set('profile', [...data.profile, { label: '', value: '' }])} disabled={data.profile.length >= 20}>Tambah baris profil</AddButton>
            <Field label="Catatan profil">{text('profileNote')}</Field>
          </Section>

          <Section title="Kalimat pembuka & penutup">
            <Group label="Pembuka" action={<ResetButton onClick={() => set('opening', OPENING)} show={data.opening !== OPENING} />}>
              <textarea aria-label="Pembuka" value={data.opening} rows={9} onChange={(e) => set('opening', e.target.value)} className={areaClass} />
            </Group>
            <Group label="Penutup">
              <textarea aria-label="Penutup" value={data.closing} rows={4} onChange={(e) => set('closing', e.target.value)} className={areaClass} />
            </Group>
          </Section>

          <details className="rounded-2xl border border-[#E0EBF5] bg-white px-5 py-4 text-sm text-[#1A1918] sm:px-7">
            <summary className="cursor-pointer font-semibold">Kode otomatis dan teks tebal</summary>
            <p className="mt-2 text-[#666666]">
              Kode di bawah diganti dengan isi formulir di semua teks. Untuk teks tebal, apit dengan **dua bintang**.
            </p>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              {Object.entries(tokenValues(data)).map(([name, value]) => (
                <div key={name} className="contents">
                  <dt className="font-mono text-[13px] text-[#205781]">{`{${name}}`}</dt>
                  <dd className="min-w-0 break-words text-[#666666]">{value || 'belum diisi'}</dd>
                </div>
              ))}
            </dl>
          </details>
        </div>

        <section aria-label="Pratinjau" className={`min-w-0 lg:sticky ${message ? 'lg:top-[120px]' : 'lg:top-[84px]'}`}>
          <p className="mb-2 text-[13px] text-[#666666]">Pratinjau. Pembagian halaman terlihat di file unduhan.</p>
          <div className="overflow-auto rounded-2xl border border-[#E0EBF5] shadow-[0_2px_8px_rgba(0,0,0,0.04)] lg:max-h-[calc(100vh-160px)]">
            <QuotationPreview data={data} />
          </div>
        </section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-2xl border border-[#E0EBF5] bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] sm:p-7">
      <h2 className="text-lg font-semibold text-[#1A1918]">{title}</h2>
      {children}
    </section>
  );
}

const labelClass = 'text-[13px] font-semibold text-[#3A5A70]';

/** A label wrapping one input. */
function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className={`mb-1.5 block ${labelClass}`}>{label}</span>
      {children}
      {hint !== undefined && <span className="mt-1 block text-xs text-[#666666]">{hint}</span>}
    </label>
  );
}

/** Like Field, for content that holds buttons and so cannot sit inside a <label>. */
function Group({
  label, hint, action, children,
}: { label: string; hint?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <span className={labelClass}>{label}</span>
        {action}
      </div>
      {children}
      {hint && <p className="mt-1 text-xs text-[#666666]">{hint}</p>}
    </div>
  );
}

function AddButton({ onClick, disabled, children }: { onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`${textButton} disabled:opacity-40`}>
      <Plus size={16} /> {children}
    </button>
  );
}

function ResetButton({ onClick, show }: { onClick: () => void; show: boolean }) {
  if (!show) return null;
  return (
    <button
      type="button"
      className={textButton}
      onClick={() => confirm('Ganti teks yang sudah diubah dengan template?') && onClick()}
    >
      <RotateCcw size={14} /> Kembalikan template
    </button>
  );
}

function NumberInput({
  value, onChange, max, decimal = false, label,
}: { value: number; onChange: (v: number) => void; max: number; decimal?: boolean; label?: string }) {
  return (
    <input
      type="number"
      aria-label={label}
      min={0}
      max={max}
      step={decimal ? 'any' : 1}
      // An empty box reads better than a 0 the admin has to delete first.
      value={value || ''}
      onChange={(e) => {
        const n = Math.min(Math.max(Number(e.target.value) || 0, 0), max);
        onChange(decimal ? n : Math.round(n));
      }}
      className={inputClass}
    />
  );
}

function PriceInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <input
      inputMode="numeric"
      value={value ? formatRupiah(value).slice(3) : ''}
      placeholder="4.500.000"
      onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '').slice(0, 12)))}
      className={inputClass}
    />
  );
}
