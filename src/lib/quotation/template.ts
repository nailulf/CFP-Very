import type { QuotationData, TaxMode } from './schema';

/**
 * Starting text for a new quotation. Words in {curly braces} are filled in from
 * the form when the document is rendered — see `tokenValues` in document.ts.
 */

export const RUNDOWN_TEMPLATES: { id: string; label: string; rows: QuotationData['rundown'] }[] = [
  {
    id: '90',
    label: '90 menit — 3 sesi',
    rows: [
      { agenda: 'Pembukaan & Money Mood Check', minutes: 5 },
      { agenda: 'Sesi 1 — Mengelola Gaji', minutes: 20 },
      { agenda: 'Game 1 — Atur Gaji 30 Hari', minutes: 10 },
      { agenda: 'Sesi 2 — Investasi untuk Pemula', minutes: 20 },
      { agenda: 'Game 2 — Mitos atau Fakta', minutes: 10 },
      { agenda: 'Sesi 3 — Resolusi Keuangan', minutes: 15 },
      { agenda: 'Tanya jawab & penutup', minutes: 10 },
    ],
  },
  {
    id: '180',
    label: '180 menit — 4 sesi + istirahat',
    rows: [
      { agenda: 'Pembukaan dan games ice breaker tentang keuangan', minutes: 10 },
      { agenda: 'Sesi 1 — Potret ekonomi dan keuangan, cek kesehatan keuangan', minutes: 20 },
      { agenda: 'Sesi 2 — Mengelola gaji: anggaran, tabungan, dan dana darurat', minutes: 40 },
      { agenda: 'Group work — Pengisian worksheet skenario', minutes: 15 },
      { agenda: 'Sesi 3 — Menghindari utang: simulasi biaya, pinjol, dan judi online', minutes: 30 },
      { agenda: 'Istirahat dan salat Asar', minutes: 15 },
      { agenda: 'Sesi 4 — Resolusi keuangan: langkah, tujuan, dan rencana aksi pribadi', minutes: 35 },
      { agenda: 'Tanya jawab dan penutup', minutes: 15 },
    ],
  },
];

const PPN_TERM =
  '- TemanTumbuh belum berstatus Pengusaha Kena Pajak (PKP), sehingga nilai penawaran tidak dikenakan PPN.';
const RECEIPT_TERM =
  '- Bukti potong {pajak} mohon disampaikan kepada TemanTumbuh setelah pembayaran dilakukan.';
const DUE_TERM =
  '- Pembayaran dilakukan melalui transfer bank paling lambat {tempo_bayar} hari kalender setelah kegiatan terlaksana, kecuali disepakati lain.';

export const PAYMENT_TERMS: Record<TaxMode, string> = {
  neto: [
    '- Nilai **{harga}** merupakan nilai neto yang diterima TemanTumbuh. {pajak} ditanggung perusahaan dengan metode gross-up, sehingga nilai bruto menjadi {bruto}.',
    RECEIPT_TERM,
    PPN_TERM,
    DUE_TERM,
  ].join('\n'),
  bruto: [
    '- Nilai **{harga}** merupakan nilai bruto sebelum dipotong {pajak}.',
    RECEIPT_TERM,
    PPN_TERM,
    DUE_TERM,
  ].join('\n'),
  tanpa: [PPN_TERM, DUE_TERM].join('\n'),
};

export const OPENING = `Terima kasih atas kesempatan yang diberikan kepada TemanTumbuh untuk menyampaikan penawaran {judul} {perusahaan}. Merujuk pada proposal program yang telah kami sampaikan, bersama ini kami sampaikan rincian kegiatan beserta penawaran biaya pelaksanaannya.

Program dibawakan oleh perencana keuangan bersertifikat CFP® dengan pendekatan praktis, sehingga peserta tidak hanya memahami konsep pengelolaan keuangan, tetapi juga menyusun rencana keuangan yang dapat langsung diterapkan.`;

export const OFFER_TERMS = `- Biaya yang tercantum berlaku untuk seluruh ruang lingkup pada proposal dan quotation ini.
- Konfirmasi paling lambat **{batas_konfirmasi}** diperlukan agar materi dan worksheet dapat disiapkan tepat waktu.
- Penambahan peserta di atas {maks_peserta} orang, sesi tambahan, atau batch berikutnya akan dikuotasi terpisah.
- Program bersifat edukatif, tidak memuat rekomendasi produk keuangan tertentu maupun nasihat investasi yang bersifat individual.
- Materi, modul, dan worksheet digunakan untuk keperluan internal kegiatan dan tidak diperkenankan untuk diperjualbelikan kembali.`;

export const PROFILE: QuotationData['profile'] = [
  { label: 'Fasilitator', value: 'Aditya Very Cleverina, CFP®' },
  {
    label: 'Sertifikasi',
    value: 'Certified Financial Planner (CFP®) — FPSB Indonesia, Credential ID 2600 0001',
  },
  { label: 'Peran', value: 'Co-Founder & Financial Planner, TemanTumbuh' },
  {
    label: 'Pengalaman',
    value:
      '5+ tahun di Bank Indonesia pada bidang pasar keuangan, regulasi, dan stabilitas sistem keuangan; latar belakang sustainable finance dan edukasi keuangan',
  },
  { label: 'Program Korporat', value: 'PT Mayora Indah Tbk · Tokopedia · Pinhome · Bank Indonesia' },
  { label: 'Dokumentasi', value: 'Instagram Highlights @verycleverina · temantumbuh.com/korporat' },
];

export function createQuotation(args: {
  number: string;
  date: string;
  payment: QuotationData['payment'];
}): QuotationData {
  return {
    number: args.number,
    date: args.date,
    validityDays: 30,
    confirmBy: '',
    company: '',
    picTeam: 'Tim Human Resources',
    picName: '',
    programTitle: 'Program Edukasi Keuangan Karyawan',
    programName: '',
    eventDate: '',
    startTime: '13:00',
    format: 'Offline, sesi tatap muka di kantor {perusahaan}',
    participants: '30 karyawan',
    maxParticipants: 30,
    facilitator: 'Aditya Very Cleverina, CFP®',
    material: '1. Mengelola Gaji\n2. Investasi untuk Pemula\n3. Resolusi Keuangan',
    opening: OPENING,
    rundown: RUNDOWN_TEMPLATES[0].rows.map((r) => ({ ...r })),
    rundownNote: 'Alokasi waktu dapat disesuaikan setelah diskusi bersama tim {perusahaan}.',
    packages: [
      {
        name: '{program} — {durasi} menit',
        scope:
          '- Sesi edukasi tatap muka bersama fasilitator CFP®\n- Materi presentasi yang disesuaikan dengan kebutuhan perusahaan\n- Worksheet anggaran gaji bulanan\n- Materi pembelajaran format PDF untuk peserta',
        volume: '1 sesi · {peserta}',
        price: 0,
      },
    ],
    taxMode: 'neto',
    taxArticle: '23',
    taxPercent: 2,
    paymentDueDays: 14,
    paymentTerms: PAYMENT_TERMS.neto,
    payment: args.payment,
    offerTerms: OFFER_TERMS,
    profile: PROFILE.map((r) => ({ ...r })),
    profileNote:
      'Nama organisasi dicantumkan sebagai rekam jejak kegiatan edukasi, bukan sebagai pernyataan dukungan atau afiliasi.',
    closing:
      'Demikian penawaran ini kami sampaikan sebagai bahan pertimbangan. Kami berharap dapat berkontribusi dalam program edukasi keuangan karyawan {perusahaan} dan siap melakukan penyesuaian lebih lanjut sesuai kebutuhan perusahaan.',
  };
}
