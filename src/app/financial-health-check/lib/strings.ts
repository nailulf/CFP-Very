import type { Lang } from '@/lib/lang-context';
import {
  emergencyFundTarget, lifeCoverTarget, monthlyExpenses, netWorth, totalAssets, type StepKey,
} from './calculations';
import type {
  Answers, HealthInsurance, JobStatus, MaritalStatus, OverallLevel, RatioKey, RatioResult, RatioStatus,
} from './types';

// This feature keeps its own bilingual strings. Indonesian first, English in step.

const UNITS = {
  id: { locale: 'id-ID', big: [[1e12, 'triliun'], [1e9, 'miliar'], [1e6, 'juta'], [1e3, 'ribu']] },
  en: { locale: 'en-US', big: [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']] },
} as const;

/** "Rp1,44 miliar" or "Rp1.44 billion". */
export function rupiah(value: number, lang: Lang): string {
  const { locale, big } = UNITS[lang];
  const sign = value < 0 ? '-' : '';
  const amount = Math.abs(value);
  // Compare the rounded amount, so 999.999 becomes 1 juta and not 1.000 ribu.
  const unit = big.find(([size]) => Math.round((amount / size) * 100) / 100 >= 1);
  const text = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 2 });
  return unit ? `${sign}Rp${text(amount / unit[0])} ${unit[1]}` : `${sign}Rp${text(amount)}`;
}

/** "Rp500.000", for prices. */
export const fullRupiah = (value: number, lang: Lang) => `Rp${value.toLocaleString(UNITS[lang].locale)}`;

const decimal = (value: number, lang: Lang) =>
  value.toLocaleString(UNITS[lang].locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export interface StepText {
  title: string;
  body: string;
  facts: [label: string, value: string][];
  tip: string;
}

interface Strings {
  intro: { title: string; body: string };
  progress: (step: number) => string;
  back: string;
  next: string;
  finish: string;
  optional: string;
  steps: { title: string; body: string }[];
  fields: Record<
    'maritalStatus' | 'dependents' | 'jobStatus' | 'income' | 'livingCosts' | 'debtPayment' | 'monthlySavings'
    | 'cash' | 'investments' | 'otherAssets' | 'debts' | 'healthInsurance' | 'hasLifeInsurance' | 'lifeCoverage',
    { label: string; hint?: string }
  >;
  marital: Record<MaritalStatus, string>;
  job: Record<JobStatus, string>;
  health: Record<HealthInsurance, string>;
  life: { yes: string; no: string };
  errors: { required: string; amount: string; savings: string; name: string; email: string; phone: string; consent: string };
  results: {
    title: string;
    outOf: string;
    level: Record<OverallLevel, [label: string, message: string]>;
    status: Record<RatioStatus, string>;
    ratiosTitle: string;
    ratiosBody: string;
    noData: string;
    restart: string;
  };
  ratio: Record<RatioKey, { name: string; target: (a: Answers) => string }>;
  contact: {
    bullets: string[]; name: string; email: string; phone: string;
    consent: string; privacy: string; privacyHref: string; sending: string;
    limited: string; failed: string; skip: string;
  };
  delivery: { emailed: (email: string) => string; notEmailed: string; notSaved: string };
  report: {
    title: string; filename: string; for: (name: string) => string; page: (n: number, total: number) => string;
    columns: [string, string, string, string]; about: Record<RatioKey, string>;
  };
  email: { subject: string; tagline: string; heading: string; intro: string; reply: string; footer: string };
  plan: { title: string; body: string; allGood: string; disclaimer: string };
  consult: { title: string; body: string; from: (price: string) => string; cta: string };
}

export const STRINGS: Record<Lang, Strings> = {
  id: {
    intro: {
      title: 'Cek kesehatan keuanganmu',
      body: 'Jawab 13 pertanyaan dan isi kontakmu untuk melihat skor, 7 rasio keuangan, dan langkah pertama yang cocok buatmu. Gratis.',
    },
    progress: (step) => `Langkah ${step} dari 5`,
    back: 'Kembali',
    next: 'Lanjut',
    finish: 'Lihat hasilku',
    optional: 'opsional',
    steps: [
      { title: 'Tentang kamu', body: 'Dipakai untuk menentukan target dana daruratmu.' },
      { title: 'Uang masuk dan keluar', body: 'Perkiraan per bulan sudah cukup.' },
      { title: 'Harta dan utang', body: 'Kosongkan kalau tidak punya.' },
      { title: 'Proteksi', body: 'Asuransi yang kamu punya sekarang.' },
      { title: 'Hasilmu hampir siap', body: 'Isi kontakmu untuk membuka hasil lengkapnya.' },
    ],
    fields: {
      maritalStatus: { label: 'Status pernikahan' },
      dependents: { label: 'Jumlah tanggungan', hint: 'Anak, orang tua, atau saudara yang kamu biayai' },
      jobStatus: { label: 'Pekerjaan' },
      income: { label: 'Total penghasilan', hint: 'Gaji, usaha sampingan, sewa, dan lainnya' },
      livingCosts: { label: 'Pengeluaran rutin', hint: 'Makan, transportasi, tagihan, premi asuransi. Tanpa cicilan.' },
      debtPayment: { label: 'Cicilan utang', hint: 'KPR, kendaraan, kartu kredit, pinjaman' },
      monthlySavings: { label: 'Yang ditabung dan diinvestasikan' },
      cash: { label: 'Uang tunai dan tabungan' },
      investments: { label: 'Investasi', hint: 'Reksa dana, saham, emas, deposito' },
      otherAssets: { label: 'Properti, kendaraan, dan aset lain', hint: 'Perkiraan harga jual sekarang' },
      debts: { label: 'Total sisa utang', hint: 'KPR, kendaraan, kartu kredit, pinjaman' },
      healthInsurance: { label: 'Asuransi kesehatan' },
      hasLifeInsurance: { label: 'Asuransi jiwa' },
      lifeCoverage: { label: 'Uang pertanggungan asuransi jiwa', hint: 'Lihat nilainya di polismu' },
    },
    marital: { single: 'Lajang', married: 'Menikah', divorced: 'Cerai' },
    job: {
      employee: 'Karyawan', civilServant: 'PNS/TNI/Polri', business: 'Wirausaha',
      freelancer: 'Freelancer', notWorking: 'Belum bekerja',
    },
    health: { bpjs: 'BPJS saja', bpjsPrivate: 'BPJS + swasta', private: 'Swasta saja', none: 'Tidak punya' },
    life: { yes: 'Punya', no: 'Tidak punya' },
    errors: {
      required: 'Pilih salah satu.',
      amount: 'Isi perkiraan jumlahnya.',
      savings: 'Jumlah ini tidak bisa lebih besar dari penghasilanmu.',
      name: 'Isi namamu.',
      email: 'Isi alamat email yang benar.',
      phone: 'Isi nomor yang benar, atau kosongkan.',
      consent: 'Centang persetujuan ini untuk melanjutkan.',
    },
    results: {
      title: 'Skor kesehatan keuanganmu',
      outOf: 'dari 100',
      level: {
        excellent: ['Sangat sehat', 'Keuanganmu dalam kondisi prima! Pertahankan dan terus kembangkan.'],
        good: ['Sehat', 'Keuanganmu sudah cukup baik. Beberapa area masih bisa dioptimalkan.'],
        fair: ['Cukup', 'Ada beberapa area yang perlu diperbaiki. Yuk, mulai rencanakan!'],
        attention: ['Perlu perhatian', 'Beberapa hal perlu segera dibenahi. Mulai dari satu langkah dulu.'],
      },
      status: { green: 'Sehat', yellow: 'Cukup', red: 'Perlu dibenahi' },
      ratiosTitle: '7 rasio keuanganmu',
      ratiosBody: 'Diurutkan dari yang paling perlu dibenahi.',
      noData: 'Data belum cukup',
      restart: 'Ulangi dari awal',
    },
    ratio: {
      emergencyFund: { name: 'Dana darurat', target: (a) => `Target ${emergencyFundTarget(a).green} bulan` },
      assetNetWorthRatio: { name: 'Investasi', target: () => 'Target 50% dari kekayaan bersih' },
      insuranceCoverage: { name: 'Proteksi', target: () => 'Target kesehatan dan jiwa' },
      savingRatio: { name: 'Tabungan bulanan', target: () => 'Target 20% dari penghasilan' },
      debtAssetRatio: { name: 'Utang dibanding aset', target: () => 'Target di bawah 30%' },
      debtServiceRatio: { name: 'Cicilan bulanan', target: () => 'Target di bawah 30%' },
      solvencyRatio: { name: 'Kekayaan bersih', target: () => 'Target minimal 50% dari aset' },
    },
    contact: {
      bullets: [
        'Skor dan 7 rasio keuanganmu',
        'Sampai 3 langkah pertama, lengkap dengan nominalnya',
        'Laporan PDF yang dikirim ke emailmu',
      ],
      name: 'Nama',
      email: 'Email',
      phone: 'WhatsApp',
      consent: 'Saya setuju Teman Tumbuh menyimpan kontak dan semua jawaban saya, termasuk angka keuangan, mengirim laporannya ke email saya, serta menghubungi saya tentang hasil ini.',
      privacy: 'Kebijakan privasi',
      privacyHref: '/kebijakan-privasi',
      sending: 'Menyiapkan hasilmu…',
      limited: 'Laporan email sudah mencapai batas hari ini. Kamu tetap bisa melihat hasilnya sekarang.',
      failed: 'Ada kendala saat menyimpan datamu. Periksa koneksimu, lalu coba lagi.',
      skip: 'Lihat hasil tanpa laporan email',
    },
    delivery: {
      emailed: (email) => `Laporan PDF sudah dikirim ke ${email}. Belum masuk? Cek folder spam.`,
      notEmailed: 'Laporan PDF belum terkirim ke emailmu, tapi hasil lengkapnya ada di halaman ini.',
      notSaved: 'Laporan PDF tidak dikirim, tapi hasil lengkapnya ada di halaman ini.',
    },
    report: {
      title: 'Laporan kesehatan keuangan',
      filename: 'laporan-kesehatan-keuangan.pdf',
      for: (name) => `Untuk ${name}`,
      page: (n, total) => `Halaman ${n} dari ${total}`,
      columns: ['Rasio', 'Hasilmu', 'Target', 'Status'],
      about: {
        emergencyFund: 'Berapa bulan kamu bisa bertahan tanpa penghasilan',
        assetNetWorthRatio: 'Porsi investasi dari kekayaan bersih',
        insuranceCoverage: 'Asuransi kesehatan dan jiwa',
        savingRatio: 'Porsi penghasilan yang ditabung dan diinvestasikan',
        debtAssetRatio: 'Total utang dari seluruh aset',
        debtServiceRatio: 'Porsi penghasilan untuk membayar cicilan',
        solvencyRatio: 'Aset yang benar-benar milikmu setelah dikurangi utang',
      },
    },
    email: {
      subject: 'Laporan kesehatan keuanganmu',
      tagline: 'Cek Kesehatan Keuangan',
      heading: 'Laporanmu sudah siap',
      intro: 'Terima kasih sudah mengecek kesehatan keuanganmu. Laporan PDF terlampir di email ini: skor, 7 rasio, dan langkah pertama yang bisa kamu mulai.',
      reply: 'Ada yang ingin ditanyakan? Balas saja email ini.',
      footer: 'Kamu menerima email ini karena alamat ini diisi di Cek Kesehatan Keuangan temantumbuh.com. Kalau bukan kamu yang mengisinya, abaikan saja.',
    },
    plan: {
      title: 'Langkah pertamamu',
      body: 'Dihitung dari angka yang kamu isi.',
      allGood: 'Semua rasiomu sehat. Pertahankan kebiasaanmu, dan cek lagi kalau ada perubahan besar seperti menikah, punya anak, atau pindah kerja.',
      disclaimer: 'Hasil ini adalah edukasi keuangan umum dari angka yang kamu isi, bukan nasihat keuangan pribadi. Target tiap rasio adalah patokan umum.',
    },
    consult: {
      title: 'Mau dibahas bareng perencana keuangan CFP®?',
      body: '2 sesi: kenali kondisimu, lalu terima rekomendasinya.',
      from: (price) => `Mulai ${price}.`,
      cta: 'Lihat paket konsultasi',
    },
  },
  en: {
    intro: {
      title: 'Check your financial health',
      body: '13 questions, then your score and 7 financial ratios right away. Free, no sign-up.',
    },
    progress: (step) => `Step ${step} of 5`,
    back: 'Back',
    next: 'Next',
    finish: 'See my result',
    optional: 'optional',
    steps: [
      { title: 'About you', body: 'We use this to set your emergency fund target.' },
      { title: 'Money in and out', body: 'A monthly estimate is enough.' },
      { title: 'What you own and owe', body: 'Leave empty if you have none.' },
      { title: 'Protection', body: 'The insurance you have now.' },
      { title: 'Your result is almost ready', body: 'Leave your contact to open the full result.' },
    ],
    fields: {
      maritalStatus: { label: 'Marital status' },
      dependents: { label: 'Number of dependents', hint: 'Children, parents or siblings you support' },
      jobStatus: { label: 'Work' },
      income: { label: 'Total income', hint: 'Salary, side business, rent and anything else' },
      livingCosts: { label: 'Regular spending', hint: 'Food, transport, bills, insurance premiums. Without loan payments.' },
      debtPayment: { label: 'Loan payments', hint: 'Mortgage, vehicle, credit card, other loans' },
      monthlySavings: { label: 'Amount you save and invest' },
      cash: { label: 'Cash and savings' },
      investments: { label: 'Investments', hint: 'Mutual funds, stocks, gold, time deposits' },
      otherAssets: { label: 'Property, vehicles and other assets', hint: 'Roughly what they would sell for today' },
      debts: { label: 'Total debt remaining', hint: 'Mortgage, vehicle, credit card, other loans' },
      healthInsurance: { label: 'Health insurance' },
      hasLifeInsurance: { label: 'Life insurance' },
      lifeCoverage: { label: 'Life insurance coverage', hint: 'You can find the amount in your policy' },
    },
    marital: { single: 'Single', married: 'Married', divorced: 'Divorced' },
    job: {
      employee: 'Employee', civilServant: 'Civil servant/military/police', business: 'Business owner',
      freelancer: 'Freelancer', notWorking: 'Not working yet',
    },
    health: { bpjs: 'BPJS only', bpjsPrivate: 'BPJS + private', private: 'Private only', none: 'None' },
    life: { yes: 'Yes', no: 'No' },
    errors: {
      required: 'Choose one.',
      amount: 'Enter an estimate.',
      savings: 'This cannot be more than your income.',
      name: 'Enter your name.',
      email: 'Enter a valid email address.',
      phone: 'Enter a valid number, or leave it empty.',
      consent: 'Tick this box to continue.',
    },
    results: {
      title: 'Your financial health score',
      outOf: 'out of 100',
      level: {
        excellent: ['Very healthy', 'Your finances are in great shape! Keep it up and keep growing.'],
        good: ['Healthy', 'Your finances are doing well. A few areas can still improve.'],
        fair: ['Fair', 'A few areas need work. Let’s start planning!'],
        attention: ['Needs attention', 'A few things need fixing soon. Start with just one step.'],
      },
      status: { green: 'Healthy', yellow: 'Fair', red: 'Needs work' },
      ratiosTitle: 'Your 7 financial ratios',
      ratiosBody: 'Sorted by what needs the most work.',
      noData: 'Not enough data',
      restart: 'Start again',
    },
    ratio: {
      emergencyFund: { name: 'Emergency fund', target: (a) => `Target ${emergencyFundTarget(a).green} months` },
      assetNetWorthRatio: { name: 'Investments', target: () => 'Target 50% of net worth' },
      insuranceCoverage: { name: 'Protection', target: () => 'Target health and life' },
      savingRatio: { name: 'Monthly savings', target: () => 'Target 20% of income' },
      debtAssetRatio: { name: 'Debt vs assets', target: () => 'Target below 30%' },
      debtServiceRatio: { name: 'Loan payments', target: () => 'Target below 30%' },
      solvencyRatio: { name: 'Net worth', target: () => 'Target at least 50% of assets' },
    },
    contact: {
      bullets: [
        'Your score and 7 financial ratios',
        'Up to 3 first steps, with the amounts',
        'A PDF report sent to your email',
      ],
      name: 'Name',
      email: 'Email',
      phone: 'WhatsApp',
      consent: 'I agree that Teman Tumbuh stores my contact and all my answers, including my financial figures, emails me the report, and contacts me about this result.',
      privacy: 'Privacy policy',
      privacyHref: '/privacy-policy',
      sending: 'Preparing your result…',
      limited: 'Email reports have reached today’s limit. You can still see your result now.',
      failed: 'We had a problem saving your details. Check your connection and try again.',
      skip: 'See my result without the email report',
    },
    delivery: {
      emailed: (email) => `We sent the PDF report to ${email}. Not there? Check your spam folder.`,
      notEmailed: 'The PDF report did not reach your email, but the full result is on this page.',
      notSaved: 'The PDF report was not sent, but the full result is on this page.',
    },
    report: {
      title: 'Financial health report',
      filename: 'financial-health-report.pdf',
      for: (name) => `For ${name}`,
      page: (n, total) => `Page ${n} of ${total}`,
      columns: ['Ratio', 'Your result', 'Target', 'Status'],
      about: {
        emergencyFund: 'How many months you could last without income',
        assetNetWorthRatio: 'Share of your net worth that is invested',
        insuranceCoverage: 'Health and life insurance',
        savingRatio: 'Share of your income you save and invest',
        debtAssetRatio: 'Total debt compared with everything you own',
        debtServiceRatio: 'Share of your income that goes to loan payments',
        solvencyRatio: 'What is truly yours after taking off debt',
      },
    },
    email: {
      subject: 'Your financial health report',
      tagline: 'Financial Health Check',
      heading: 'Your report is ready',
      intro: 'Thank you for checking your financial health. Your PDF report is attached: your score, 7 ratios and the first steps you can take.',
      reply: 'Any questions? Just reply to this email.',
      footer: 'You received this email because this address was entered in the Financial Health Check on temantumbuh.com. If that was not you, please ignore it.',
    },
    plan: {
      title: 'Your first steps',
      body: 'Worked out from the numbers you entered.',
      allGood: 'All your ratios are healthy. Keep up your habits, and check again after a big change such as marriage, a child or a new job.',
      disclaimer: 'This result is general financial education based on the numbers you entered, not personal financial advice. Each target is a general guide.',
    },
    consult: {
      title: 'Want to go through it with a CFP® financial planner?',
      body: '2 sessions: understand where you stand, then get your recommendation.',
      from: (price) => `From ${price}.`,
      cta: 'See consultation packages',
    },
  },
};

export function ratioValue(key: RatioKey, a: Answers, { value }: RatioResult, lang: Lang): string {
  if (key === 'insuranceCoverage') {
    if (a.healthInsurance === 'none' && a.hasLifeInsurance) return lang === 'id' ? 'Jiwa saja' : 'Life only';
    return STRINGS[lang].health[a.healthInsurance];
  }
  if (value === null) return STRINGS[lang].results.noData;
  if (key === 'emergencyFund') return `${decimal(value, lang)} ${lang === 'id' ? 'bulan' : 'months'}`;
  return `${decimal(value, lang)}%`;
}

/** One line that turns the ratio into rupiah or a missing item. */
export function ratioNote(key: RatioKey, a: Answers, { value, status }: RatioResult, lang: Lang): string {
  const id = lang === 'id';
  const rp = (n: number) => rupiah(n, lang);
  if (value === null) return id ? 'Belum ada aset yang diisi' : 'No assets entered yet';

  switch (key) {
    case 'emergencyFund': {
      const short = emergencyFundTarget(a).green * monthlyExpenses(a) - a.cash;
      if (status === 'green') return id ? 'Targetmu sudah tercapai' : 'You have reached your target';
      return id ? `Kurang ${rp(short)} dari target` : `${rp(short)} short of your target`;
    }
    case 'savingRatio': {
      const short = a.income * 0.2 - a.monthlySavings;
      if (status === 'green') return id ? 'Targetmu sudah tercapai' : 'You have reached your target';
      return id ? `Kurang ${rp(short)} per bulan` : `${rp(short)} short each month`;
    }
    case 'debtServiceRatio': {
      if (a.debtPayment === 0) return id ? 'Tidak ada cicilan' : 'No loan payments';
      if (status === 'green') return id ? 'Masih aman' : 'Within a safe range';
      const limit = rp(a.income * 0.3);
      return id ? `Batas amanmu ${limit} per bulan` : `Your safe limit is ${limit} a month`;
    }
    case 'debtAssetRatio':
      if (a.debts === 0) return id ? 'Tidak ada utang' : 'No debt';
      return id ? `Utang ${rp(a.debts)}, aset ${rp(totalAssets(a))}` : `Debt ${rp(a.debts)}, assets ${rp(totalAssets(a))}`;
    case 'solvencyRatio':
      return id
        ? `Aset ${rp(totalAssets(a))} dikurangi utang: ${rp(netWorth(a))}`
        : `Assets of ${rp(totalAssets(a))} minus debt: ${rp(netWorth(a))}`;
    case 'assetNetWorthRatio':
      if (netWorth(a) <= 0) return id ? 'Utangmu masih melebihi aset' : 'You owe more than you own';
      return id ? `${rp(a.investments)} dari ${rp(netWorth(a))}` : `${rp(a.investments)} of ${rp(netWorth(a))}`;
    case 'insuranceCoverage':
      if (a.healthInsurance === 'none') return id ? 'Belum ada asuransi kesehatan' : 'No health insurance yet';
      if (!a.hasLifeInsurance) return id ? 'Belum ada asuransi jiwa' : 'No life insurance yet';
      if (a.lifeCoverage < lifeCoverTarget(a)) {
        return id ? 'Pertanggungan jiwa di bawah patokan' : 'Life coverage is below the guide';
      }
      if (status === 'green') return id ? 'Sudah lengkap' : 'Complete';
      return id ? 'Asuransi kesehatan bisa dilengkapi' : 'Health cover could be broader';
  }
}

export function stepText(step: StepKey, a: Answers, lang: Lang): StepText {
  const id = lang === 'id';
  const rp = (n: number) => rupiah(n, lang);
  const now = id ? 'Sekarang' : 'Now';

  switch (step) {
    case 'emergencyFund': {
      const months = emergencyFundTarget(a).green;
      const expenses = monthlyExpenses(a);
      const target = months * expenses;
      return {
        title: id ? `Isi dana darurat sampai ${months} bulan` : `Build ${months} months of emergency fund`,
        body: id
          ? `Pengeluaranmu, termasuk cicilan, ${rp(expenses)} per bulan. Targetnya mengikuti pekerjaan dan tanggunganmu.`
          : `You spend ${rp(expenses)} a month, loan payments included. The target depends on your work and dependents.`,
        facts: [[now, rp(a.cash)], ['Target', rp(target)], [id ? 'Kurang' : 'To go', rp(target - a.cash)]],
        tip: id ? 'Mulai dari: buat rekening terpisah khusus dana darurat.' : 'Start here: open a separate account just for emergencies.',
      };
    }
    case 'instalments': {
      const limit = a.income * 0.3;
      return {
        title: id ? 'Turunkan cicilan bulanan' : 'Lower your monthly loan payments',
        body: id
          ? 'Cicilan yang sehat ada di bawah 30% dari penghasilan.'
          : 'Healthy loan payments stay below 30% of income.',
        facts: [[now, rp(a.debtPayment)], [id ? 'Batas aman' : 'Safe limit', rp(limit)]],
        tip: id
          ? 'Mulai dari: tunda utang baru, lalu lunasi yang bunganya paling tinggi.'
          : 'Start here: pause new loans, then pay off the one with the highest interest.',
      };
    }
    case 'debts':
      return {
        title: id ? 'Kecilkan utang dibanding aset' : 'Shrink your debt compared with your assets',
        body: id ? 'Utang yang sehat ada di bawah 30% dari total aset.' : 'Healthy debt stays below 30% of total assets.',
        facts: [[id ? 'Total utang' : 'Total debt', rp(a.debts)], [id ? 'Total aset' : 'Total assets', rp(totalAssets(a))]],
        tip: id
          ? 'Mulai dari: catat semua utang beserta bunganya, lalu dahulukan utang konsumtif.'
          : 'Start here: list every debt with its interest, then clear consumer debt first.',
      };
    case 'insurance': {
      if (a.healthInsurance === 'none') {
        return {
          title: id ? 'Punya asuransi kesehatan dulu' : 'Get health insurance first',
          body: id
            ? 'Satu kali rawat inap bisa menghabiskan tabunganmu.'
            : 'A single hospital stay can use up your savings.',
          facts: [[now, id ? 'Belum ada' : 'None'], ['Target', id ? 'BPJS aktif' : 'Active BPJS']],
          tip: id ? 'Mulai dari: daftarkan atau aktifkan BPJS Kesehatan.' : 'Start here: register for BPJS Kesehatan, or reactivate it.',
        };
      }
      if (a.dependents === 0) {
        return {
          title: id ? 'Lengkapi asuransi kesehatan' : 'Strengthen your health cover',
          body: id
            ? 'Kamu belum punya tanggungan, jadi asuransi jiwa belum mendesak. Utamakan perlindungan kesehatan.'
            : 'You have no dependents, so life insurance is not urgent yet. Put health cover first.',
          facts: [[now, STRINGS[lang].health[a.healthInsurance]]],
          tip: id
            ? 'Mulai dari: cek manfaat kesehatan dari kantormu.'
            : 'Start here: check the health benefits you get from work.',
        };
      }
      const target = lifeCoverTarget(a);
      if (a.lifeCoverage >= target) {
        return {
          title: id ? 'Lengkapi asuransi kesehatan' : 'Strengthen your health cover',
          body: id ? 'Asuransi jiwamu sudah sesuai patokan.' : 'Your life cover already meets the guide.',
          facts: [[now, STRINGS[lang].health[a.healthInsurance]]],
          tip: id
            ? 'Mulai dari: cek manfaat kesehatan dari kantormu.'
            : 'Start here: check the health benefits you get from work.',
        };
      }
      return {
        title: id ? 'Lengkapi proteksi keluarga' : 'Complete your family’s protection',
        body: id
          ? 'Ada orang yang bergantung pada penghasilanmu. Patokan uang pertanggungan di sini adalah 10 kali penghasilan setahun.'
          : 'Someone depends on your income. The guide used here is coverage of 10 times your yearly income.',
        facts: [
          [now, a.hasLifeInsurance ? rp(a.lifeCoverage) : id ? 'Belum ada' : 'None'],
          [id ? 'Patokan' : 'Guide', rp(target)],
        ],
        tip: id
          ? 'Mulai dari: cek dulu apakah kantormu sudah memberi asuransi jiwa.'
          : 'Start here: check whether your employer already gives you life insurance.',
      };
    }
    case 'savings': {
      const target = a.income * 0.2;
      return {
        title: id ? 'Naikkan tabungan bulanan ke 20%' : 'Raise your monthly savings to 20%',
        body: id
          ? 'Uang ini bisa dipakai untuk mengisi dana darurat, lalu investasi.'
          : 'Use it to fill your emergency fund first, then to invest.',
        facts: [[now, rp(a.monthlySavings)], ['Target', rp(target)], [id ? 'Tambahan' : 'Extra', rp(target - a.monthlySavings)]],
        tip: id ? 'Mulai dari: pasang transfer otomatis di hari gajian.' : 'Start here: set up an automatic transfer on payday.',
      };
    }
    case 'investments':
      return {
        title: id ? 'Tambah porsi investasi' : 'Grow the share you invest',
        body: id
          ? 'Lakukan bertahap, setelah dana darurat dan proteksimu cukup.'
          : 'Do this gradually, once your emergency fund and protection are in place.',
        facts: [
          [now, rp(a.investments)],
          ...(netWorth(a) > 0 ? [[id ? 'Kekayaan bersih' : 'Net worth', rp(netWorth(a))] as [string, string]] : []),
        ],
        tip: id
          ? 'Mulai dari: tentukan tujuan dan jangka waktunya sebelum memilih produk.'
          : 'Start here: set the goal and time frame before you choose a product.',
      };
  }
}
