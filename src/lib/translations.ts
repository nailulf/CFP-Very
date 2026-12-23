export type Lang = 'id' | 'en';

export const translations = {
  id: {
    navbar: {
      servicesMenu: {
        label: 'Layanan',
        items: [
          { label: 'Template Keuangan / Produk Digital', href: '/#services' },
          { label: 'Konsultasi Keuangan Pribadi', href: '/konsultasi' },
          { label: 'Corporate Training', href: '/korporat' },
        ],
      },
      links: [
        { label: 'Cara Kerja', href: '/konsultasi' },
        { label: 'Blog', href: '/blog' },
        { label: 'Testimoni', href: '/#testimoni' },
      ],
      cta: 'Contact Us',
    },
    home: {
      hero: {
        kicker: ['Financial planning', 'untuk kehidupan nyata'],
        headline: ['Rencanakan uangmu.', 'Bangun hidup yang', 'kamu mau.'],
        lede: 'Dari mengatur cash flow, membangun dana darurat, investasi, proteksi, sampai menyiapkan rumah, pendidikan anak, dan pensiun — kami bantu menyusun strategi keuangan yang sesuai dengan kondisi dan tujuan hidupmu.',
        ctaPrimary: 'Mulai Konsultasi',
        ctaSecondary: 'Lihat Layanan',
        stats: [
          { value: '50+', label: 'Klien didampingi' },
          { value: '2', label: 'Klien korporat' },
          { value: '64K+', label: 'Pengikut Instagram' },
        ],
        credential: {
          name: 'Aditya Very Cleverina, CFP\u00ae',
          role: 'Certified Financial Planner',
          meta: 'M.Sc. Sustainable Development \u00b7 Ex-Bank Indonesia',
        },
      },
      clients: {
        label: 'Dipercaya oleh',
      },
      problem: {
        title: 'Mungkin kamu ada di sini?',
        lede: 'Penghasilan bertambah, tapi kok rasanya uang tetap nggak pernah cukup? Mungkin masalahnya bukan kamu kurang menghasilkan — bisa jadi uangmu belum punya sistem dan arah yang jelas.',
        items: [
          { state: 'Penghasilan sudah naik', consequence: 'Tapi belum punya sistem keuangan yang jelas.' },
          { state: 'Punya banyak financial goals', consequence: 'Rumah, menikah, anak, investasi, pensiun — semuanya penting, tapi bingung prioritasnya.' },
          { state: 'Sudah investasi', consequence: 'Tapi belum tahu apakah investasi yang dimiliki sudah sesuai tujuan.' },
          { state: 'Mulai membangun keluarga', consequence: 'Mulai memikirkan rumah, anak, proteksi, dan masa depan.' },
          { state: 'Punya cicilan', consequence: 'Ingin tahu apakah utang dan cicilan masih sehat.' },
          { state: 'Ingin hidup nyaman', consequence: 'Ingin menikmati hidup tanpa mengorbankan masa depan.' },
        ],
        close: 'Kalau kamu merasa relate dengan salah satunya, financial planning bisa membantu.',
        cta: 'Lihat bagaimana kami bisa membantu',
      },
      services: {
        title: 'Kenali kondisi keuanganmu. Susun langkah berikutnya.',
        lede: 'Kami bantu melihat kondisi keuanganmu secara menyeluruh, lalu menyusun langkah yang sesuai dengan hidupmu.',
        items: [
          {
            quote: 'Sebenarnya kondisi keuanganku sehat nggak?',
            name: 'Financial Health Check',
            desc: 'Review kondisi keuanganmu secara menyeluruh, dan tahu apa yang perlu diperbaiki.',
            cta: 'Cek gratis',
          },
          {
            quote: 'Aku tahu mau ke mana, tapi belum tahu caranya.',
            name: 'Personal Financial Planning',
            desc: 'Rencana keuangan menyeluruh untuk mencapai tujuan hidupmu, satu per satu.',
            cta: 'Lihat detail',
          },
          {
            quote: 'Kami ingin membangun masa depan bersama.',
            name: 'Couple & Family Planning',
            desc: 'Menyusun sistem keuangan pasangan dan keluarga: rumah, anak, proteksi, pensiun.',
            cta: 'Lihat detail',
          },
        ],
        cta: 'Belum tahu mana yang cocok? Mulai konsultasi',
      },
      corporate: {
        overline: 'Untuk perusahaan',
        title: ['Kami juga mengadakan training keuangan', 'untuk perusahaan.'],
        lede: 'Sesi praktis untuk karyawan Anda — cash flow, utang, proteksi, dan persiapan pensiun — dibawakan langsung oleh Certified Financial Planner. Tersedia dalam dua format.',
        items: [
          {
            label: 'Seminar',
            name: 'Financial Planning Workshop',
            desc: 'Seminar offline atau online untuk membantu karyawan memahami perencanaan keuangan pribadi.',
          },
          {
            label: 'In-house',
            name: 'Custom Corporate Program',
            desc: 'Training multi-sesi di perusahaan Anda, dirancang untuk tujuan yang spesifik.',
          },
        ],
        cta: 'Pelajari lebih lanjut',
        ctaNote: 'Kirim kebutuhan tim Anda, kami susun programnya.',
      },
      testimonials: {
        title: 'Mereka pernah ada di posisi yang sama.',
        lede: 'Dari bingung mulai dari mana, sampai akhirnya punya angka, prioritas, dan rencana yang jelas.',
        prev: 'Testimoni sebelumnya',
        next: 'Testimoni berikutnya',
        regionLabel: 'Testimoni klien',

        items: [
          {
            quote: "Meeting pertama dengan Mba Very, sangat nyaman dan merasa sangat didengarkan tanpa judgement. Sangat informatif dan ga pelit ilmu. Laporan yang didapat juga sangat detail dan beyond our expectations. Thank you Mba Very ✨",
            name: 'Rifka',
            role: 'Ibu rumah tangga',
            initials: 'RA',
            tag: 'Couple & Family Planning',
          },
          {
            quote: 'Yang paling kami apresiasi dari sesi ini adalah pendekatannya yang personal dan berbasis tujuan. Kami tidak hanya membahas produk atau instrumen investasi, tetapi juga menyusun strategi yang realistis sesuai target, jangka waktu, dan profil risiko kami. Setelah sesi, kami merasa lebih yakin dan memiliki arah yang jelas dalam mengelola keuangan untuk tujuan jangka pendek, menengah dan panjang.',
            name: 'Kurnia & Anna',
            role: 'Keluarga',
            initials: 'KA',
            tag: 'Couple & Family Planning',
          },
          {
            quote: 'Very memberikan penjelasan yang mudah dicerna dan gampang diaplikasikan secara langsung. very juga sangat memahami concern dari kliennya <3',
            name: 'Atik',
            role: 'HR manager',
            initials: 'AN',
            tag: 'Personal Financial Planning',
          },
          {
            quote: 'Kami sangat terbantu dengan sesi konsultasi ini. Penyampaian materi dan solusi sangat mudah dipahami. Kami sangat merasa didengar, dipahami, dan rencana keuangan kedepan yang diberikan sangat relevan. Konsultannya juga ramah dan sangat komunikatif :)',
            name: 'Nabila & Theo',
            role: 'Keluarga',
            initials: 'NT',
            tag: 'Couple & Family Planning',
          },
        ],
      },
      products: {
        title: 'Mau mulai sendiri dulu? Bisa.',
        lede: 'Kalau belum siap melakukan financial planning, kamu bisa mulai dengan tools yang membantu memahami dan mengatur keuangan sendiri.',
        free: 'Gratis',
        download: 'Unduh',
        view: 'Lihat',
        prev: 'Produk sebelumnya',
        next: 'Produk berikutnya',
        regionLabel: 'Daftar produk digital',
        cta: 'Lihat semua financial tools',
        modal: {
          title: 'Produk Digital & Template',
          subtitle: 'tools untuk bantu atur keuanganmu',
          close: 'Tutup',
          freeSection: 'Unduhan Gratis',
          paidSection: 'Tools Premium',
          more: 'selengkapnya',
          less: 'lebih sedikit',
          downloadFree: 'Unduh Gratis',
          getTemplate: 'Dapatkan Template',
        },
        items: {
          'template-budgeting': {
            title: 'Template Budgeting',
            description: 'Template budgeting lengkap untuk membantu kamu mengatur uang dengan lebih terstruktur tanpa terasa ribet. Dashboard otomatis merangkum income, pengeluaran, tabungan, dan sisa budget setiap bulan. Semua pos pengeluaran bisa didetailkan mulai dari kebutuhan rumah tangga, lifestyle, cicilan, sampai sinking fund. Ada Budget Tracker untuk membandingkan rencana vs aktual, Cash Flow Summary, dan indikator otomatis untuk melihat apakah pengeluaran masih on track. Cocok untuk kamu yang ingin mulai budgeting, membangun kebiasaan finansial yang lebih sehat, dan tahu ke mana uangmu pergi setiap bulan.',
          },
          'thr-budget-2026': {
            title: 'Template Budget THR 2026',
            description: 'Rencanakan alokasi THR kamu dengan perhitungan otomatis untuk tabungan dan pengeluaran.',
          },
          'simulasi-KPR': {
            title: 'Simulasi KPR',
            description: 'Mau beli rumah tapi bingung cicilan per bulannya berapa? Template ini bantu kamu simulasi KPR secara otomatis. Tinggal masukkan harga rumah, DP, tenor, dan suku bunga — langsung keluar hitungan cicilan bulanan, total bunga, dan total pembayaran. Bisa bandingkan sampai 3 skenario sekaligus! Lengkap dengan perbandingan properti, budget tracker biaya notaris & pajak, jadwal cicilan 12 bulan pertama, estimasi biaya pindahan, plus tips dan checklist dokumen KPR.',
          },
          'dana-pensiun': {
            title: 'Dana Pensiun',
            description: 'Mulai siapkan masa pensiun dari sekarang, berapapun usiamu! Masukkan usia sekarang, target pensiun, estimasi pengeluaran bulanan nanti, asumsi inflasi dan return investasi — template langsung hitung total dana yang dibutuhkan dan berapa yang harus ditabung tiap bulan. Bandingkan beberapa skenario untuk lihat bedanya mulai nabung di usia 25 vs 35. Ada simulasi future value dengan compound interest. Cocok untuk karyawan, freelancer, dan wirausaha muda.',
          },
          'dana-pendidikan': {
            title: 'Dana Pendidikan',
            description: 'Template lengkap buat orang tua yang ingin merencanakan biaya sekolah anak secara terstruktur. Dashboard otomatis menampilkan total estimasi vs pengeluaran aktual. Ada fitur School Comparison yang otomatis cek sekolah mana yang sesuai budget. Payment Tracker dengan status warna otomatis, plus simulasi menabung per bulan. Cocok untuk persiapan dana pendidikan dari SD, SMP, SMA hingga Universitas.',
          },
          'budget-pernikahan': {
            title: 'Simulasi Budget Pernikahan',
            description: 'Simulasi budget pernikahan dengan berbagai opsi pengeluaran dan pemasukan.',
          },
        },
      },
      finalCTA: {
        headline: 'Keuangan belum ideal bukan alasan untuk menunda perencanaan.',
        lede: 'Mulai dari kondisi kamu hari ini. Kita susun langkah berikutnya bersama.',
        ctaPrimary: 'Mulai Konsultasi',
        ctaSecondary: 'Financial Health Check gratis',
        assurances: ['Tanpa menghakimi', 'Tanpa template yang dipaksakan', 'Rencana yang dibuat untuk kamu'],
      },
    },
    hero: {
      badge: 'Bestie keuanganmu udah di sini',
      headline: ['Berhenti khawatir.', 'Mulai kelola', 'keuanganmu.'],
      sub: 'Pelatihan keuangan pribadi, produk digital & sesi 1-on-1 yang beneran masuk akal — tanpa istilah ribet, biar kamu langsung paham.',
      ctaPrimary: 'Mulai Sekarang',
      ctaSecondary: 'Lihat Produk',
      trust: 'Dipercaya 500+ klien',
      rating: 'Rating 4.9/5',
      heroCaption: 'Perencana Keuangan Bersertifikat, Mantan Bankir Sentral',
    },
    services: {
      badge: 'Yang Bisa Saya Lakukan',
      title: ['Tiga cara ambil kendali', 'keuanganmu'],
      subtitle: 'Pilih yang pas. Gabungin. Atau sekalian ambil semua.',
      digital: {
        title: 'Produk Digital & Template',
        description: 'Alat siap pakai buat glow-up keuanganmu. Planner, tracker & panduan yang dibikin biar beneran kepake.',
        points: ['Planner Siap Pakai', 'Tracker Investasi', 'Unduhan Digital Instan'],
        toolsSuffix: 'template & alat',
        freeSuffix: 'unduhan gratis tersedia',
      },
      consultation: {
        title: ['Konsultasi', 'Keuangan Pribadi'],
        description:
          'Dapatkan konsultasi online personal yang mencakup arus kas, neraca keuangan, dana darurat, perencanaan pensiun & lebih banyak lagi — disesuaikan dengan kehidupan nyatamu. Ingin tahu posisimu? Cek kesehatan keuanganmu secara gratis hanya dengan satu klik.',
        points: [
          'Analisis Arus Kas & Anggaran',
          'Perencanaan Dana Pendidikan & Masa Depan',
          'Strategi Utang & Tinjauan Kekayaan Bersih',
          'Perencanaan Dana Darurat & Perlindungan',
          'Perencanaan Pensiun & Berbasis Tujuan',
        ],
        cta: 'Financial Health Check',
      },
      group: {
        title: ['Sesi Kelompok', 'atau Korporat'],
        description:
          'Bawa kebiasaan finansial sehat ke tim Anda lewat sesi korporat yang dirancang khusus — dari seminar sekali jalan hingga program multi-sesi. Materi praktis yang benar-benar bisa langsung dipakai tim Anda, dibawakan oleh Certified Financial Planner.',
        points: [
          'Seminar Kesehatan Keuangan',
          'Program Edukasi Multi-Sesi',
          'Workshop Korporat yang Dirancang Khusus',
          'Pemeriksaan Keuangan Karyawan',
        ],
        cta: 'Selengkapnya',
      },
    },
    howItWorks: {
      badge: 'Sangat Mudah',
      title: ['Cara kerjanya', '(spoiler: sangat mudah)'],
      steps: [
        {
          title: 'Jadwalkan Discovery Call',
          desc: 'Ceritakan situasi keuanganmu (santai, nggak bakal dihakimi kok)',
        },
        {
          title: 'Dapatkan rencana personal',
          desc: 'Saya akan membuat rencana yang sesuai dengan hidupmu, bukan template standar',
        },
        {
          title: 'Ambil kendali keuanganmu',
          desc: 'Jalankan dengan percaya diri. Saya bakal dukung kamu di tiap langkah!',
        },
      ],
    },
    socialProof: {
      badge: 'Orang Nyata, Hasil Nyata',
      title: ['Mereka bilang yang baik-baik', '(padahal mereka nggak saya suap, lho)'],
      stats: [
        { value: '+++', label: 'Klien Bahagia', valueColor: '#205781' },
        { value: 'Rp 5M+', label: 'Dana Tertata', valueColor: '#4F9DA6' },
        { value: '4.9⭐', label: 'Rating Rata-rata', valueColor: '#8AD6C1' },
      ],
      testimonials: [
        {
          quote:
            "Saya berubah dari 'Ke mana uang saya pergi?' menjadi punya sistem yang nyata. Aditya membuat keuangan terasa seperti obrolan dengan teman pintar.",
          name: 'Berlian K.',
          role: 'Ibu Bekerja',
          initials: 'BK',
        },
        {
          quote:
            'Sesi kelompoknya seru banget! Saya belajar lebih banyak dalam 2 jam daripada berbulan-bulan membaca blog keuangan. Plus, energi Aditya sangat menular.',
          name: 'Angel.',
          role: 'Legal Korporat',
          initials: 'AR',
        },
        {
          quote:
            'Planner digitalnya sudah balik modal di minggu pertama. Saya akhirnya punya sistem yang berhasil dan tidak membuat saya menangis. 10/10.',
          name: 'Bintang R.',
          role: 'Manajer Keuangan',
          initials: 'BR',
        },
      ],
    },
    finalCTA: {
      headline: ['Siap akhirnya', 'pegang kendali keuanganmu?'],
      sub: ['Yuk, bangun sistem yang bikin keuanganmu tetap rapi.', 'Jadwalkan Discovery Call untuk memulai.'],
      ctaPrimary: 'Jadwalkan Discovery Call',
      ctaSecondary: 'Lihat Produk',
      footnote: 'Tanpa komitmen · Tanpa tekanan · Santai saja ☕',
    },
    footer: {
      brand: 'Profesional dan terpercaya Mendampingi Anda dalam mengelola keuangan secara terencana untuk mencapai tujuan finansial yang lebih terarah dan berkelanjutan.',
      columns: [
        {
          heading: 'Layanan',
          links: [
            { label: 'Konsultasi Keuangan', href: '/#services' },
            { label: 'Produk Digital', href: '/#services' },
            { label: 'Sesi Pelatihan Kelompok', href: '/#services' },
            { label: 'Financial Health Check', href: '/financial-health-check' },
          ],
        },
        {
          heading: 'Perusahaan',
          links: [
            { label: 'Cara Kerja', href: '/konsultasi' },
            { label: 'Testimoni', href: '/#testimoni' },
            { label: 'Blog', href: '/blog' },
            { label: 'Hubungi Kami', href: 'https://wa.me/6281806484635', external: true },
            { label: 'Kebijakan Privasi', href: '/kebijakan-privasi' },
          ],
        },
      ],
      copyright: 'Hak cipta dilindungi.',
      tagline: 'Menghadirkan solusi finansial dengan pendekatan yang terarah dan berkelanjutan.',
    },
    konsultasi: {
      meta: {
        title: 'Konsultasi Keuangan Pribadi',
        description:
          'Konsultasi 1-on-1 bersama Perencana Keuangan bersertifikat untuk memetakan kondisi keuanganmu dan menyusun strategi yang sesuai dengan tujuanmu.',
      },
      hero: {
        eyebrow: 'KONSULTASI 1-ON-1',
        title: 'Konsultasi Keuangan Pribadi',
        subtitle:
          'Kami mulai dengan memetakan kondisi keuanganmu dan mengukur rasio kesehatan keuanganmu, lalu menyusun strategi yang sesuai dengan tujuan dan keadaanmu.',
        cta: 'Jadwalkan Sesi Konsultasi',
        badges: [
          { title: 'Data rahasia & terlindungi', desc: 'Datamu aman, privasimu terjaga' },
          { title: 'Wujudkan tujuan keuangan', desc: 'Tujuan keuanganmu, satu per satu tercapai' },
          { title: 'Resolusi keuangan tercapai', desc: 'Resolusi keuangan bukan cuma wacana' },
          { title: 'Kondisi keuangan membaik', desc: 'Keuangan yang makin sehat, hati yang makin tenang' },
        ],
      },
      help: {
        eyebrow: 'CARA KAMI MEMBANTU',
        title: 'Bagaimana Kami Mendampingi Kamu',
        subtitle:
          'Kami mulai dengan memetakan kondisi keuanganmu dan mengukur rasio kesehatan keuanganmu. Dari pemahaman itulah kami menyusun strategi yang sesuai dengan tujuan dan keadaan keuanganmu.',
        items: [
          { title: 'Financial Check Up', desc: 'Evaluasi keuangan menyeluruh bersama Perencana Keuangan bersertifikat untuk memahami kondisimu saat ini, mengenali yang perlu dibenahi, dan menentukan langkah awal yang tepat.' },
          { title: 'Menentukan Tujuan Keuangan', desc: 'Kami membantu menata prioritas dan menetapkan tenggat yang realistis untuk setiap tujuan, sehingga langkahmu punya arah yang jelas dan terukur.' },
          { title: 'Menyusun Strategi Capai Tujuan', desc: 'Kami merancang strategi alokasi investasi, proteksi aset, dan manajemen risiko yang disesuaikan dengan kemampuan dan profilmu, bukan pendekatan seragam.' },
          { title: 'Action Plan', desc: 'Kamu menerima laporan lengkap berupa PDF berisi hasil evaluasi, strategi investasi, rencana proteksi aset, dan catatan perbaikan yang bisa langsung diterapkan.' },
        ],
      },
      services: {
        eyebrow: 'LAYANAN KONSULTASI',
        title: 'Lebih dari Sekadar Mengatur Cashflow',
        subtitle:
          'Konsultasi perencanaan keuangan bersama kami memberikan pendampingan menyeluruh untuk mendekatkanmu pada setiap tujuan keuangan, lewat langkah yang terukur dan berkelanjutan.',
        items: [
          { title: 'Konsultasi Pinjaman Kredit Bank & Lembaga', desc: 'Kami menelaah opsi kredit seperti KPR, KKB, dan pinjaman jangka panjang lain, supaya kamu memilih dengan matang, mendapat opsi paling efisien, dan terhindar dari biaya tersembunyi.' },
          { title: 'Dana Pensiun', desc: 'Persiapan dana pensiun sekaligus strategi menuju kebebasan finansial. Cocok untukmu yang ingin keleluasaan pensiun lebih awal dengan rasa aman.' },
          { title: 'Dana Pendidikan', desc: 'Perencanaan kebutuhan pendidikan anak dengan skema proteksi aset dan strategi investasi optimal, agar masa depan pendidikan mereka lebih terjamin.' },
        ],
        cta: 'Jadwalkan Sesi Konsultasimu',
      },
      faq: {
        eyebrow: 'FAQ',
        title: 'Pertanyaan yang Sering Ditanyakan',
        items: [
          { q: 'Apa itu perencanaan keuangan?', a: 'Perencanaan keuangan adalah proses menata pengelolaan keuangan secara tepat dan terarah untuk mencapai tujuan hidupmu atau keluargamu. Prosesnya mencakup penyusunan dan penerapan rencana keuangan yang dibuat khusus, karena kondisi dan tujuan setiap orang berbeda.' },
          { q: 'Berapa biaya konsultasi keuangan?', a: 'Biaya disesuaikan dengan tahap hidup dan kompleksitas situasi keuanganmu. Paket Starter Rp500.000 (fresh graduate/single, 1 sesi 90 menit). Paket Family Rp1.000.000 (pasangan/keluarga muda, proses 2–3 minggu). Paket Comprehensive Rp2.000.000 (mapan/kompleks, proses ±1 bulan).' },
          { q: 'Berapa banyak sesi konsultasi yang dijalani?', a: 'Ada 2 sesi: Discovery meeting dan recommendation meeting.' },
          { q: 'Bagaimana timeline konsultasinya?', a: 'Minggu 1 — Discovery Meeting. Minggu 2 — Penyampaian Data Keuangan. Minggu 3 — Recommendation Meeting.' },
          { q: 'Apakah konsultasi bisa bersama pasangan?', a: 'Bisa, sendiri maupun bersama pasangan, selama sesuai durasi dan layanan yang dipilih.' },
          { q: 'Bagaimana cara membeli jasa konsultasi secara online?', a: 'Daftar lewat halaman ini, pilih jadwal yang tersedia, isi datamu, pilih metode pembayaran, lalu kamu akan menerima email konfirmasi jadwal Discovery meeting. Usahakan hadir 5 menit sebelum sesi.' },
          { q: 'Kapan saja jadwal konsultasi tersedia?', a: 'Setiap hari, Senin–Minggu, pukul 09.00–20.00 WIB.' },
          { q: 'Apakah pembayaran bisa dicicil?', a: 'Untuk saat ini pembayaran belum bisa dicicil dan dilakukan penuh di awal.' },
          { q: 'Apakah bisa refund?', a: 'Refund bisa diajukan paling lambat H-2 sebelum jadwal, dengan pengembalian maksimal 50%. Jika konsultasi sudah berlangsung, refund tidak dapat dilakukan.' },
          { q: 'Bagaimana kerahasiaan data dan informasiku?', a: 'Perencana Keuangan (CFP®) kami terikat etika profesi dan prinsip kerahasiaan. Semua informasi yang kamu bagikan kami jaga dan hanya digunakan untuk kepentingan konsultasi.' },
        ],
      },
      booking: {
        steps: { schedule: 'Pilih Jadwal', details: 'Data Diri', confirm: 'Konfirmasi' },
        packages: {
          label: 'Pilih Paket',
          subtitle: 'Pilih paket yang paling sesuai dengan kebutuhanmu.',
          popular: 'Paling Populer',
          items: [
            { id: 'starter', name: 'Paket Starter', audience: 'Untuk fresh graduate atau kamu yang masih single', duration: '1 sesi (90 menit)', features: ['Budgeting & rencana arus kas', 'Rencana dana darurat', 'Strategi investasi dasar', 'Financial check-up dasar'] },
            { id: 'family', name: 'Paket Family', audience: 'Untuk pasangan atau keluarga muda', duration: 'Proses 2–3 minggu', features: ['Cash flow & financial check-up keluarga', 'Perencanaan dana pendidikan anak', 'Dana darurat & strategi asuransi', 'Strategi investasi keluarga'] },
            { id: 'comprehensive', name: 'Paket Comprehensive', audience: 'Untuk kamu yang sudah mapan atau punya situasi keuangan kompleks', duration: 'Proses ± 1 bulan', features: ['Financial plan lengkap (6 pos)', 'Strategi pajak & pensiun', 'Estate planning (rencana waris)', 'Review portofolio investasi menyeluruh'] },
          ],
        },
        closed: {
          title: 'Booking sementara ditutup',
          body: 'Pendaftaran konsultasi sedang kami tutup sementara. Hubungi kami via WhatsApp untuk jadwal berikutnya.',
          cta: 'Hubungi via WhatsApp',
        },
        timeline: {
          title: 'Alur Konsultasi Bersama Kami',
          subtitle:
            'Biar kamu tahu apa yang akan kita jalani bareng — dari awal sampai kamu menerima rekomendasi. Santai, terarah, satu langkah dalam satu waktu.',
          items: [
            { week: 'Minggu 1', title: 'Initial Meeting (60 menit)', desc: 'Kita mulai dengan ngobrol soal gambaran kondisi keuanganmu, tujuan yang ingin dicapai, dan area yang bisa dioptimalkan.' },
            { week: 'Minggu 2', title: 'Penyampaian Data Keuangan', desc: 'Kamu melengkapi data keuangan yang dibutuhkan (via email), sebagai bahan analisis kami secara menyeluruh.' },
            { week: 'Minggu 3', title: 'Recommendation Meeting', desc: 'Setelah analisis selesai, kita bertemu lagi membahas rekomendasi yang kami susun khusus untukmu.' },
          ],
          note: 'Setiap tahap dirancang agar kamu punya cukup waktu memahami setiap langkah, tanpa terburu-buru.',
        },
        schedule: {
          dateLabel: 'Pilih Tanggal',
          timeLabel: 'Pilih Jam (WIB)',
          empty: 'Tidak ada jadwal tersedia.',
          prevMonth: 'Bulan sebelumnya',
          nextMonth: 'Bulan berikutnya',
          available: 'Tersedia',
          full: 'Penuh',
          closed: 'Tutup',
          pickDate: 'Pilih tanggal dulu untuk melihat jam yang tersedia.',
        },
        details: {
          nameLabel: 'Nama Lengkap',
          emailLabel: 'Email',
          emailHint: 'Pastikan email benar',
          phoneLabel: 'No. WhatsApp',
          topicLabel: 'Apa yang ingin kamu konsultasikan?',
          topicHint: 'Bagikan masalah anda supaya kami lebih mudah mempersiapkan materi sebelum sesi konsultasi',
          optional: 'Opsional',
          errName: 'Nama wajib diisi',
          errEmail: 'Masukkan alamat email yang valid',
          errPhone: 'No. WhatsApp wajib diisi',
        },
        confirm: {
          title: 'Tinjau Pesananmu',
          summaryPackage: 'Paket',
          summaryDate: 'Tanggal',
          summaryTime: 'Jam',
          summaryName: 'Nama',
          summaryTopic: 'Topik',
          priceTitle: 'Rincian Biaya',
          total: 'Total',
          note: 'Setelah konfirmasi, kamu akan diarahkan ke halaman pembayaran aman (Mayar). Selesaikan pembayaran dalam 1 jam — lewat dari itu, slot otomatis dilepas.',
          submit: 'Konfirmasi & Bayar',
        },
        success: {
          title: 'Booking diterima!',
          body: 'Booking-mu sudah kami catat. Setelah pembayaran diterima, undangan Google Meet dikirim ke emailmu.',
          refId: 'Nomor Referensi',
          summaryTitle: 'Ringkasan Booking',
          joinMeet: 'Gabung Google Meet',
          meetNote: 'Undangan Google Calendar beserta link Google Meet sudah dikirim ke emailmu.',
          waIntro: 'Halo, saya sudah booking konsultasi:',
          whatsapp: 'Hubungi via WhatsApp',
        },
        payment: {
          createdTitle: 'Booking dibuat!',
          createdBody: 'Kamu akan diarahkan ke halaman status booking. Klik Bayar Sekarang — pembayaran terbuka di tab baru, dan status di halaman ini terupdate otomatis setelah pembayaran diterima.',
          saveLink: 'Simpan link ini untuk cek status booking-mu kapan saja:',
          payNow: 'Bayar Sekarang',
          toStatus: 'Lihat Status Booking',
          availabilityUnverified: 'Jadwal belum bisa dicek. Coba lagi beberapa saat lagi.',
          noPayUrl: 'Halaman pembayaran belum bisa dibuat. Buka halaman status untuk melanjutkan pembayaran.',
        },
        status: {
          title: 'Status Booking',
          pendingTitle: 'Menunggu Pembayaran',
          pendingBody: 'Selesaikan pembayaranmu sebelum batas waktu (1 jam sejak booking). Halaman ini diperbarui otomatis setelah pembayaran diterima.',
          paidTitle: 'Pembayaran Diterima',
          paidBody: 'Undangan Google Calendar beserta link Google Meet sudah dikirim ke emailmu.',
          meetPending: 'Undangan Google Meet akan dikirim ke emailmu sebentar lagi.',
          expiredTitle: 'Waktu Pembayaran Habis',
          expiredBody: 'Slot booking sudah dilepas. Silakan buat booking baru.',
          rebook: 'Booking Ulang',
          cancelledTitle: 'Booking Dibatalkan',
          cancelledBody: 'Booking ini sudah dibatalkan. Hubungi kami jika ada pertanyaan.',
          refundedTitle: 'Dana Dikembalikan',
          refundedBody: 'Booking ini sudah direfund. Hubungi kami jika ada pertanyaan.',
          checkStatus: 'Cek Status',
          notFound: 'Booking tidak ditemukan.',
          loadError: 'Gagal memuat status. Coba lagi.',
        },
        next: 'Lanjut',
        back: 'Kembali',
      },
    },
    korporat: {
      meta: {
        title: 'Corporate Training & Employee Financial Wellness',
        description:
          'Program in-house training keuangan untuk karyawan — dibawakan oleh Perencana Keuangan bersertifikasi CFP®, dengan materi yang ringan, relevan, dan bisa langsung dipraktikkan.',
      },
      hero: {
        eyebrow: 'IN-HOUSE TRAINING & EMPLOYEE FINANCIAL WELLNESS',
        title: 'Tingkatkan Kesejahteraan Karyawan lewat Akselerasi Literasi Finansial',
        subtitle:
          'Karyawan yang tenang soal keuangan cenderung lebih fokus, produktif, dan loyal. Lewat program in-house training TemanTumbuh, kami bantu timmu memahami uang dengan cara yang ringan, relevan, dan bisa langsung dipraktikkan.',
        cta: 'Hubungi Kami',
        badges: [
          'Mendorong employee engagement',
          'Trainer bersertifikasi resmi CFP®',
          'Topik disesuaikan kebutuhan',
          'Materi relevan & aplikatif',
        ],
      },
      why: {
        eyebrow: 'MENGAPA PENTING',
        title: 'Mengapa Financial Wellness Penting?',
        subtitle: 'Karyawan yang sehat secara finansial adalah aset yang lebih produktif dan loyal.',
        stats: [
          { value: '78%', label: 'karyawan merasa stres soal keuangan' },
          { value: '3 jam', label: 'per minggu hilang akibat stres finansial di tempat kerja' },
          { value: '2,5×', label: 'lebih loyal — karyawan yang merasa sejahtera secara finansial' },
          { value: '↑40%', label: 'produktivitas meningkat dengan program financial wellness' },
        ],
        note: 'Angka-angka di atas merupakan ringkasan dari berbagai riset corporate financial wellness global (PwC, EY, MetLife). Konteks Indonesia bisa bervariasi, tapi polanya umumnya konsisten.',
      },
      topics: {
        eyebrow: 'TOPIK PROGRAM',
        title: 'Topik Program Training Kami',
        subtitle:
          'Setiap materi kami susun lewat riset mendalam dan dibawakan oleh trainer bersertifikasi CFP®, dengan gaya penyampaian yang ringan dan interaktif — bukan presentasi satu arah.',
        items: [
          { title: 'Manajemen Keuangan Pribadi Karyawan', desc: 'Materi disampaikan dengan bahasa yang mudah dipahami dan langsung bisa diterapkan. Ringan, interaktif, dan engaging, supaya karyawan benar-benar terbawa sampai akhir sesi.' },
          { title: 'Perencanaan Keuangan Menuju Pensiun', desc: 'Mencakup studi kasus dan strategi persiapan pensiun yang kami riset secara mendalam, supaya karyawanmu bisa merencanakan masa pensiun dengan lebih tenang dan terarah.' },
          { title: 'Edukasi Investasi untuk Karyawan', desc: 'Materi investasi kami dirancang inklusif dan ramah pemula. Kami percaya semua orang bisa mulai berinvestasi untuk mencapai tujuan keuangannya, apa pun titik awalnya.' },
          { title: 'Cegah Jeratan Pinjaman Online & Judi Online', desc: 'Topik yang sering dianggap tabu ini kami bahas secara rinci, aktual, dan transparan, dengan penyampaian yang membuka mata sekaligus memberdayakan.' },
        ],
      },
      more: {
        eyebrow: 'TOPIK LAINNYA',
        title: 'Topik Materi Lainnya',
        subtitle: 'Disesuaikan dengan profil karyawan dan objektif HR/L&D.',
        groups: [
          {
            title: 'Financial Wellness',
            audience: 'Untuk semua level karyawan',
            items: [
              'Mengelola gaji dengan bijak',
              'Perencanaan keuangan untuk young professional',
              'Kebebasan finansial untuk generasi milenial',
              'Mengelola uang tanpa stres',
            ],
          },
          {
            title: 'Financial Planning',
            audience: 'Teknikal & praktis',
            items: [
              'Budgeting & manajemen arus kas',
              'Perencanaan dana darurat & asuransi',
              'Investasi untuk pemula',
              'Dasar perencanaan pensiun',
            ],
          },
          {
            title: 'Family Finance',
            audience: 'Untuk working parents & karyawan senior',
            items: [
              'Perencanaan keuangan untuk orang tua bekerja',
              'Persiapan dana pensiun yang mapan',
              'Perencanaan dana pendidikan anak',
              'Gaya hidup finansial yang berkelanjutan',
            ],
          },
        ],
        format: 'Format penyampaian ideal: 40% materi · 30% studi kasus · 30% Q&A — bukan presentasi satu arah.',
      },
      gallery: {
        eyebrow: 'DOKUMENTASI',
        title: 'Galeri Training & Webinar Kami',
        subtitle: 'Sebagian dokumentasi dari sesi corporate training dan webinar yang pernah kami adakan.',
        placeholderNote: 'Foto segera ditambahkan',
        prev: 'Foto sebelumnya',
        next: 'Foto berikutnya',
        regionLabel: 'Galeri training & webinar',
        items: [
          { company: 'Bank Indonesia', session: 'Workshop & Simulasi Perencanaan Keuangan' },
          { company: 'Bank Indonesia', session: 'Workshop & Simulasi Perencanaan Keuangan' },
          { company: 'PT Indolab Utama', session: 'Dari Mengatur Gaji ke Resolusi Keuangan 2027' },
          { company: 'PT Indolab Utama', session: 'Dari Mengatur Gaji ke Resolusi Keuangan 2027' },
        ],
      },
      testimonials: {
        eyebrow: 'TESTIMONI',
        title: 'Apa Kata Peserta Training Kami',
        subtitle: 'Cerita langsung dari karyawan dan tim HR yang sudah mengikuti sesi training finansial kami.',
        items: [
          {
            quote: 'Sangat bermanfaat karena memberikan perspektif baru dalam pengelolaan keuangan.',
            name: '',
            role: 'Asisten Direktur - Bank Indonesia',
            initials: 'A',
          },
          {
            quote: 'Narasumber memberikan informasi yang sangat lengkap dan terbuka. Sehingga, mampu membangun pemahaman kepada peserta bahwa perencanaan keuangan memiliki sifat yang sangat unik dan bersifat case by case (tidak dapat digeneralisasi). Peserta memahami aspek-aspek perencanaan keuangan, investasi, persiapan pensiun, dan tujuan keuangan lainnya dengan baik dan menyeluruh.',
            name: 'Bintang Rahani',
            role: 'Asisten Manager - Bank Indonesia',
            initials: 'BR',
          },
        ],
      },
      faq: {
        eyebrow: 'FAQ',
        title: 'Pertanyaan yang Sering Ditanyakan',
        items: [
          { q: 'Apa itu program in-house training TemanTumbuh?', a: 'Program edukasi finansial yang kami bawakan langsung untuk karyawan di perusahaanmu, baik secara tatap muka maupun online. Materinya kami sesuaikan dengan profil karyawan dan tujuan tim HR/L&D, supaya benar-benar relevan dengan kebutuhan timmu.' },
          { q: 'Apakah materinya bisa disesuaikan dengan kebutuhan perusahaan kami?', a: 'Bisa. Sebelum sesi, kami diskusi dulu bareng tim HR untuk memahami profil karyawan dan objektif yang ingin dicapai. Dari situ, kami susun materi yang paling pas, jadi bukan paket seragam untuk semua perusahaan.' },
          { q: 'Siapa yang akan membawakan trainingnya?', a: 'Sesi dibawakan oleh Perencana Keuangan bersertifikasi CFP®, sehingga materi yang disampaikan kredibel dan teruji, namun tetap dikemas ringan dan mudah dicerna.' },
          { q: 'Berapa lama durasi satu sesi training?', a: 'Durasi fleksibel dan bisa disesuaikan, mulai dari webinar singkat satu sesi hingga rangkaian education series. Kami bantu rekomendasikan format yang paling sesuai dengan kebutuhan dan ketersediaan waktu timmu.' },
          { q: 'Apakah training bisa dilakukan secara online?', a: 'Bisa. Program dapat dijalankan secara online, offline (on-site), maupun hybrid, menyesuaikan kondisi dan preferensi perusahaanmu.' },
          { q: 'Berapa jumlah peserta yang ideal dalam satu sesi?', a: 'Jumlah peserta cukup fleksibel. Kami bisa menyesuaikan pendekatan baik untuk kelompok kecil maupun audiens dalam jumlah besar, sambil menjaga sesi tetap interaktif.' },
          { q: 'Bagaimana cara mengajukan program in-house training?', a: 'Cukup hubungi kami lewat WhatsApp di +62 818-0648-4635, lalu ceritakan kebutuhan timmu. Kami akan bantu menyusun proposal program beserta rekomendasi topik, silabus, dan formatnya.' },
        ],
      },
      finalCta: {
        title: 'Siap tingkatkan financial wellness timmu?',
        subtitle: 'Ceritakan kebutuhan timmu, dan kami bantu susun proposal program beserta rekomendasi topik, silabus, dan formatnya.',
        button: 'Hubungi Kami',
      },
    },
  },

  en: {
    navbar: {
      servicesMenu: {
        label: 'Services',
        items: [
          { label: 'Financial Templates / Digital Products', href: '/#services' },
          { label: 'Personal Financial Consultation', href: '/konsultasi' },
          { label: 'Corporate Training', href: '/korporat' },
        ],
      },
      links: [
        { label: 'How It Works', href: '/konsultasi' },
        { label: 'Blog', href: '/blog' },
        { label: 'Testimonials', href: '/#testimoni' },
      ],
      cta: 'Book a Call',
    },
    home: {
      hero: {
        kicker: ['Financial planning', 'for real life'],
        headline: ['Plan your money.', 'Build the life', 'you actually want.'],
        lede: 'From cash flow and an emergency fund to investing, protection, a home, your children\u2019s education and retirement — we help you build a financial strategy that fits your situation and your goals.',
        ctaPrimary: 'Start a Consultation',
        ctaSecondary: 'See Services',
        stats: [
          { value: '50+', label: 'Clients guided' },
          { value: '2', label: 'Corporate clients' },
          { value: '64K+', label: 'Instagram followers' },
        ],
        credential: {
          name: 'Aditya Very Cleverina, CFP\u00ae',
          role: 'Certified Financial Planner',
          meta: 'M.Sc. Sustainable Development \u00b7 Ex-Bank Indonesia',
        },
      },
      clients: {
        label: 'Trusted by',
      },
      problem: {
        title: 'Does any of this sound familiar?',
        lede: 'Your income keeps growing, so why does it never feel like enough? The problem may not be how much you earn — it may be that your money has no system and no direction.',
        items: [
          { state: 'Your income has grown', consequence: 'But there is still no clear system behind it.' },
          { state: 'You have a lot of financial goals', consequence: 'A home, a wedding, children, investing, retirement — all of it matters, but which comes first?' },
          { state: 'You already invest', consequence: 'But you are not sure whether what you hold actually matches your goals.' },
          { state: 'You are starting a family', consequence: 'A home, children, protection and the years ahead are all on your mind.' },
          { state: 'You are carrying debt', consequence: 'And you want to know whether your loans are still healthy.' },
          { state: 'You want to live well', consequence: 'Without trading away your future to do it.' },
        ],
        close: 'If any of these sound like you, financial planning can help.',
        cta: 'See how we can help',
      },
      services: {
        title: 'You do not have to figure all of this out alone.',
        lede: 'We help you see your finances as a whole, then build the steps that fit your life.',
        items: [
          {
            quote: 'Is my financial situation actually healthy?',
            name: 'Financial Health Check',
            desc: 'A full review of where your money stands today, and what needs fixing first.',
            cta: 'Check for free',
          },
          {
            quote: 'I know where I want to go. I just do not know how.',
            name: 'Personal Financial Planning',
            desc: 'A complete plan that moves you toward your goals, one at a time.',
            cta: 'See details',
          },
          {
            quote: 'We want to build our future together, properly.',
            name: 'Couple & Family Planning',
            desc: 'A shared financial system for couples and families: home, children, protection, retirement.',
            cta: 'See details',
          },
        ],
        cta: 'Not sure which fits? Start a consultation',
      },
      corporate: {
        overline: 'For organisations',
        title: ['We also run financial training', 'for companies.'],
        lede: 'Practical sessions for your employees — cash flow, debt, protection and retirement — delivered by a Certified Financial Planner. Available in two formats.',
        items: [
          {
            label: 'Seminar',
            name: 'Financial Planning Workshop',
            desc: 'An offline or online seminar helping employees understand personal financial planning.',
          },
          {
            label: 'In-house',
            name: 'Custom Corporate Program',
            desc: 'Multi-session training at your company, designed around a specific objective.',
          },
        ],
        cta: 'Request a proposal',
        ctaNote: 'Tell us what your team needs and we will design the program.',
      },
      testimonials: {
        title: 'They were once exactly where you are.',
        lede: 'From not knowing where to start, to having real numbers, clear priorities and a plan.',
        prev: 'Previous testimonial',
        next: 'Next testimonial',
        regionLabel: 'Client testimonials',

        items: [
          {
            quote: 'Our first meeting with Mba Very felt comfortable, and I really felt heard without any judgement. Very informative, and she shares what she knows freely. The report we received was detailed and beyond our expectations. Thank you Mba Very \u2728',
            name: 'Rifka',
            role: 'Homemaker',
            initials: 'RA',
            tag: 'Couple & Family Planning',
          },
          {
            quote: 'What we appreciated most about this session was how personal and goal-based the approach was. We did not only discuss products or investment instruments \u2014 we built a realistic strategy around our targets, our timeframes and our risk profile. Afterwards we felt more confident, with a clear direction for managing our money across short, medium and long-term goals.',
            name: 'Kurnia & Anna',
            role: 'Family',
            initials: 'KA',
            tag: 'Couple & Family Planning',
          },
          {
            quote: 'Very explains things in a way that is easy to take in and easy to apply straight away. She also really understands what her clients are worried about <3',
            name: 'Atik',
            role: 'HR Manager',
            initials: 'AN',
            tag: 'Personal Financial Planning',
          },
          {
            quote: 'This consultation helped us enormously. The way the material and the solutions were explained was very easy to follow. We genuinely felt heard and understood, and the financial plan we were given was highly relevant. Our consultant was warm and very communicative :)',
            name: 'Nabila & Theo',
            role: 'Family',
            initials: 'NT',
            tag: 'Couple & Family Planning',
          },
        ],
      },
      products: {
        title: 'Want to start on your own first? You can.',
        lede: 'If you are not ready for full financial planning yet, start with tools that help you understand and organise your money yourself.',
        free: 'Free',
        download: 'Download',
        view: 'View',
        prev: 'Previous product',
        next: 'Next product',
        regionLabel: 'Digital product list',
        cta: 'See all financial tools',
        modal: {
          title: 'Digital Products & Templates',
          subtitle: 'tools for your financial glow-up',
          close: 'Close',
          freeSection: 'Free Downloads',
          paidSection: 'Premium Tools',
          more: 'more',
          less: 'less',
          downloadFree: 'Download Free',
          getTemplate: 'Get This Template',
        },
        items: {
          'template-budgeting': {
            title: 'Budgeting Template',
            description: 'A complete budgeting template that helps you manage your money in a more structured way, without the hassle. The automated dashboard summarises your income, spending, savings and remaining budget every month. Break down every spending category, from household needs, lifestyle and instalments to sinking funds. Includes a Budget Tracker to compare plan vs actual, a Cash Flow Summary, and automatic indicators that show whether your spending is still on track. Great if you want to start budgeting, build healthier money habits, and know where your money goes each month.',
          },
          'thr-budget-2026': {
            title: 'THR Budget 2026 Template',
            description: 'Plan your THR (holiday bonus) allocation with automated calculations for savings and spending.',
          },
          'simulasi-KPR': {
            title: 'Mortgage (KPR) Simulator',
            description: 'Want to buy a home but not sure what the monthly instalments would be? This template runs the mortgage simulation for you. Just enter the house price, down payment, tenor and interest rate to see your monthly instalment, total interest and total payment. Compare up to 3 scenarios at once! Also includes a property comparison, a budget tracker for notary fees and taxes, an instalment schedule for the first 12 months, estimated moving costs, plus tips and a mortgage document checklist.',
          },
          'dana-pensiun': {
            title: 'Retirement Fund',
            description: 'Start preparing for retirement now, whatever your age! Enter your current age, target retirement age, estimated monthly expenses, and inflation and investment return assumptions — the template instantly calculates the total fund you need and how much to save each month. Compare scenarios to see the difference between starting to save at 25 vs 35. Includes a future value simulation with compound interest. Great for employees, freelancers and young entrepreneurs.',
          },
          'dana-pendidikan': {
            title: 'Education Fund',
            description: "A complete template for parents who want to plan their children's school costs in a structured way. The automated dashboard shows total estimated vs actual spending. The School Comparison feature automatically checks which schools fit your budget. Includes a Payment Tracker with automatic colour-coded statuses, plus a monthly savings simulation. Great for building an education fund from primary school through to university.",
          },
          'budget-pernikahan': {
            title: 'Wedding Budget Simulator',
            description: 'Simulate your wedding budget with a range of expense and income options.',
          },
        },
      },
      finalCTA: {
        headline: 'You do not need your finances to be perfect before you start planning them.',
        lede: 'Start from where you are today. We will build the next steps together.',
        ctaPrimary: 'Start a Consultation',
        ctaSecondary: 'Free Financial Health Check',
        assurances: ['No judgement', 'No forced templates', 'A plan built around you'],
      },
    },
    hero: {
      badge: 'Your money bestie is here',
      headline: ['Stop stressing.', 'Start managing', 'your money.'],
      sub: 'Personal finance training, digital products & 1-on-1 sessions that actually make sense — no boring jargon, just real clarity.',
      ctaPrimary: "Let's Get Started",
      ctaSecondary: 'Browse Products',
      trust: 'Trusted by 500+ clients',
      rating: '4.9/5 rating',
      heroCaption: 'Certified Financial Planner, Ex-Central Banker',
    },
    services: {
      badge: 'What I Can Do For You',
      title: ['Three ways to take control', 'of your finances'],
      subtitle: 'Pick your vibe. Mix and match. Or go all in.',
      digital: {
        title: 'Digital Products & Templates',
        description: 'Grab-and-go tools for your financial glow-up. Planners, trackers & guides designed to be actually useful.',
        points: ['Ready-to-Use Planners', 'Investment Trackers', 'Instant Digital Download'],
        toolsSuffix: 'templates & tools',
        freeSuffix: 'free downloads available',
      },
      consultation: {
        title: ['Personal Finance', 'Consultation'],
        description:
          'Get personalized online consultations covering cash flow, balance sheets, emergency funds, retirement planning & more — tailored to your real life, not a textbook. Want to see where you stand? Check your financial health for free in just one click.',
        points: [
          'Cash Flow & Budget Analysis',
          'Education & Future Fund Planning',
          'Debt Strategy & Net Worth Review',
          'Emergency Fund & Protection Planning',
          'Retirement & Goal-Based Planning',
        ],
        cta: 'Financial Health Check',
      },
      group: {
        title: ['Group or Corporate', 'Sessions'],
        description:
          'Bring financial wellness to your team with tailored corporate sessions — from one-off seminars to multi-session programs. Practical frameworks your people can actually use, delivered by a Certified Financial Planner.',
        points: [
          'Financial Wellness Seminars',
          'Multi-Session Education Programs',
          'Customized Corporate Workshops',
          'Employee Financial Check-Up',
        ],
        cta: 'Learn More',
      },
    },
    howItWorks: {
      badge: 'Super Simple',
      title: ['How it works', "(spoiler: it's easy)"],
      steps: [
        {
          title: 'Book a discovery call',
          desc: 'Tell me about your money situation (no judgment, I promise)',
        },
        {
          title: 'Get your custom game plan',
          desc: "I'll create a plan that fits YOUR life, not some cookie-cutter template",
        },
        {
          title: 'Take control of your money',
          desc: "Execute with confidence. I'll be right there cheering you on every step of the way!",
        },
      ],
    },
    socialProof: {
      badge: 'Real People, Real Results',
      title: ['They said nice things', "(I didn't even bribe them)"],
      stats: [
        { value: '+++', label: 'Happy Clients', valueColor: '#205781' },
        { value: 'Rp 5B+', label: 'Money Organized', valueColor: '#4F9DA6' },
        { value: '4.9⭐', label: 'Average Rating', valueColor: '#8AD6C1' },
      ],
      testimonials: [
        {
          quote: "I went from 'Where does my money go?' to actually having a system. Aditya makes finance feel like a conversation with a smart friend.",
          name: 'Berlian K.',
          role: 'Working Mom',
          initials: 'BK',
        },
        {
          quote: "The group session was SO fun! I learned more in 2 hours than months of reading finance blogs. Plus, Aditya's energy is contagious.",
          name: 'Angel.',
          role: 'Corporate Legal',
          initials: 'AR',
        },
        {
          quote: "The digital planner paid for itself in week one. I finally have a system that works and doesn't make me want to cry. 10/10.",
          name: 'Bintang R.',
          role: 'Finance Manager',
          initials: 'BR',
        },
      ],
    },
    finalCTA: {
      headline: ['Ready to finally', 'feel in control of your money?'],
      sub: ["Let's build a system that keeps your finances organized.", 'Book a discovery call to get started.'],
      ctaPrimary: 'Book a Discovery Call',
      ctaSecondary: 'Browse Products',
      footnote: 'No commitment · No pressure · Just good vibes ☕',
    },
    footer: {
      brand: 'Professional and trustworthy — supporting you in managing your finances with a clear plan, to reach more focused and sustainable financial goals.',
      columns: [
        {
          heading: 'Services',
          links: [
            { label: 'Finance Consultation', href: '/#services' },
            { label: 'Digital Products', href: '/#services' },
            { label: 'Group Training Sessions', href: '/#services' },
            { label: 'Financial Health Check', href: '/financial-health-check' },
          ],
        },
        {
          heading: 'Company',
          links: [
            { label: 'How It Works', href: '/konsultasi' },
            { label: 'Testimonials', href: '/#testimoni' },
            { label: 'Blog', href: '/blog' },
            { label: 'Contact', href: 'https://wa.me/6281806484635', external: true },
            { label: 'Privacy Policy', href: '/privacy-policy' },
          ],
        },
      ],
      copyright: 'All rights reserved.',
      tagline: 'Delivering financial solutions with a focused, sustainable approach.',
    },
    konsultasi: {
      meta: {
        title: 'Personal Financial Consultation',
        description:
          '1-on-1 consultation with a certified Financial Planner to map out your finances and build a strategy aligned with your goals.',
      },
      hero: {
        eyebrow: '1-ON-1 CONSULTATION',
        title: 'Personal Financial Consultation',
        subtitle:
          'We start by mapping out your finances and measuring your financial-health ratios, then build a strategy that fits your goals and your situation.',
        cta: 'Schedule a Consultation',
        badges: [
          { title: 'Confidential & protected', desc: 'Your data is safe, your privacy respected' },
          { title: 'Reach your financial goals', desc: 'Your financial goals, achieved one by one' },
          { title: 'Resolutions achieved', desc: 'Financial resolutions, not just talk' },
          { title: 'Healthier finances', desc: 'Healthier money, a calmer mind' },
        ],
      },
      help: {
        eyebrow: 'HOW WE HELP',
        title: 'How We Walk Alongside You',
        subtitle:
          'We start by mapping out your finances and measuring your financial-health ratios. From that understanding, we build a strategy that fits your goals and your financial situation.',
        items: [
          { title: 'Financial Check Up', desc: 'A thorough financial review with a certified Financial Planner to understand where you stand today, spot what needs fixing, and define the right first steps.' },
          { title: 'Setting Financial Goals', desc: 'We help you organize your priorities and set realistic deadlines for each goal, so your steps have a clear, measurable direction.' },
          { title: 'Building a Strategy to Reach Your Goals', desc: 'We design an investment allocation, asset protection, and risk management strategy tailored to your means and profile, not a one-size-fits-all approach.' },
          { title: 'Action Plan', desc: 'You receive a complete PDF report covering the review results, investment strategy, asset protection plan, and improvement notes you can apply right away.' },
        ],
      },
      services: {
        eyebrow: 'CONSULTATION SERVICES',
        title: 'More Than Just Managing Cash Flow',
        subtitle:
          'Financial planning consultation with us provides end-to-end guidance to bring you closer to every financial goal, through measured and sustainable steps.',
        items: [
          { title: 'Bank & Institutional Credit Consultation', desc: 'We review credit options such as mortgages, vehicle loans, and other long-term financing, so you choose wisely, get the most efficient option, and avoid hidden costs.' },
          { title: 'Retirement Fund', desc: 'Preparing your retirement fund alongside a strategy toward financial freedom. Ideal if you want the flexibility to retire early with peace of mind.' },
          { title: 'Education Fund', desc: 'Planning your children’s education needs with asset protection schemes and an optimal investment strategy, so their educational future is more secure.' },
        ],
        cta: 'Schedule Your Consultation',
      },
      faq: {
        eyebrow: 'FAQ',
        title: 'Frequently Asked Questions',
        items: [
          { q: 'What is financial planning?', a: 'Financial planning is the process of organizing your finances in a precise and purposeful way to achieve your or your family’s life goals. The process involves building and implementing a tailored financial plan, because everyone’s situation and goals are different.' },
          { q: 'How much does a financial consultation cost?', a: 'The fee is matched to your life stage and the complexity of your financial situation. Starter package Rp500,000 (fresh graduate/single, one 90-minute session). Family package Rp1,000,000 (couples/young families, 2–3 week process). Comprehensive package Rp2,000,000 (established/complex, around 1 month process).' },
          { q: 'How many consultation sessions are involved?', a: 'There are 2 sessions: an discovery meeting and a recommendation meeting.' },
          { q: 'What is the consultation timeline?', a: 'Week 1 — Discovery Meeting. Week 2 — Submitting Financial Data. Week 3 — Recommendation Meeting.' },
          { q: 'Can the consultation be done together with my partner?', a: 'Yes, alone or together with your partner, as long as it fits the duration and service you choose.' },
          { q: 'How do I purchase the consultation service online?', a: 'Sign up through this page, pick an available time, fill in your details, choose a payment method, then you will receive an email confirming the discovery meeting schedule. Please try to arrive 5 minutes before the session.' },
          { q: 'When are consultation slots available?', a: 'Every day, Monday–Sunday, from 9:00 AM to 8:00 PM WIB.' },
          { q: 'Can the payment be paid in installments?', a: 'For now, payment cannot be made in installments and must be paid in full upfront.' },
          { q: 'Is a refund possible?', a: 'A refund can be requested no later than 2 days before the scheduled session, with a maximum of 50% returned. Once the consultation has taken place, a refund is not possible.' },
          { q: 'How is the confidentiality of my data and information handled?', a: 'Our Financial Planner (CFP®) is bound by professional ethics and confidentiality principles. All information you share is kept secure and used only for the purposes of the consultation.' },
        ],
      },
      booking: {
        steps: { schedule: 'Choose a Time', details: 'Your Details', confirm: 'Confirm' },
        packages: {
          label: 'Choose a Package',
          subtitle: 'Pick the package that best fits your needs.',
          popular: 'Most Popular',
          items: [
            { id: 'starter', name: 'Starter Package', audience: 'For fresh graduates or if you’re still single', duration: '1 session (90 minutes)', features: ['Budgeting & cash flow plan', 'Emergency fund plan', 'Basic investment strategy', 'Basic financial check-up'] },
            { id: 'family', name: 'Family Package', audience: 'For couples or young families', duration: '2–3 week process', features: ['Family cash flow & financial check-up', 'Children’s education fund planning', 'Emergency fund & insurance strategy', 'Family investment strategy'] },
            { id: 'comprehensive', name: 'Comprehensive Package', audience: 'For those who are established or have a complex financial situation', duration: '± 1 month process', features: ['Complete financial plan (6 areas)', 'Tax & retirement strategy', 'Estate planning', 'Full investment portfolio review'] },
          ],
        },
        closed: {
          title: 'Booking is temporarily closed',
          body: 'Consultation sign-ups are temporarily closed. Contact us via WhatsApp for the next available schedule.',
          cta: 'Contact via WhatsApp',
        },
        timeline: {
          title: 'How the Consultation Works With Us',
          subtitle:
            'So you know what we’ll go through together — from the start until you receive your recommendations. Relaxed, focused, one step at a time.',
          items: [
            { week: 'Week 1', title: 'Initial Meeting (60 minutes)', desc: 'We start by talking through an overview of your financial situation, the goals you want to reach, and the areas that can be optimized.' },
            { week: 'Week 2', title: 'Submitting Financial Data', desc: 'You provide the financial data we need (via email) as material for our thorough analysis.' },
            { week: 'Week 3', title: 'Recommendation Meeting', desc: 'Once the analysis is complete, we meet again to go over the recommendations we’ve prepared specifically for you.' },
          ],
          note: 'Each stage is designed to give you enough time to understand every step, without feeling rushed.',
        },
        schedule: {
          dateLabel: 'Choose a Date',
          timeLabel: 'Choose a Time (WIB)',
          empty: 'No schedules available.',
          prevMonth: 'Previous month',
          nextMonth: 'Next month',
          available: 'Available',
          full: 'Fully booked',
          closed: 'Closed',
          pickDate: 'Pick a date first to see the available times.',
        },
        details: {
          nameLabel: 'Full Name',
          emailLabel: 'Email',
          emailHint: 'Make sure your email is correct',
          phoneLabel: 'WhatsApp Number',
          topicLabel: 'What would you like to consult about?',
          topicHint: 'Share your situation so we can better prepare the material before your consultation session.',
          optional: 'Optional',
          errName: 'Name is required',
          errEmail: 'Enter a valid email address',
          errPhone: 'WhatsApp number is required',
        },
        confirm: {
          title: 'Review Your Booking',
          summaryPackage: 'Package',
          summaryDate: 'Date',
          summaryTime: 'Time',
          summaryName: 'Name',
          summaryTopic: 'Topic',
          priceTitle: 'Price Breakdown',
          total: 'Total',
          note: 'After confirming, you will be redirected to a secure payment page (Mayar). Complete payment within 1 hour — after that, the slot is automatically released.',
          submit: 'Confirm & Pay',
        },
        success: {
          title: 'Booking received!',
          body: 'Your booking has been recorded. Once payment is received, a Google Meet invite will be sent to your email.',
          refId: 'Reference Number',
          summaryTitle: 'Booking Summary',
          joinMeet: 'Join Google Meet',
          meetNote: 'A Google Calendar invite with the Google Meet link has been sent to your email.',
          waIntro: 'Hi, I just booked a consultation:',
          whatsapp: 'Contact via WhatsApp',
        },
        payment: {
          createdTitle: 'Booking created!',
          createdBody: 'You will be taken to your booking status page. Click Pay Now — payment opens in a new tab, and the status on this page updates automatically once payment is received.',
          saveLink: 'Save this link to check your booking status anytime:',
          payNow: 'Pay Now',
          toStatus: 'View Booking Status',
          availabilityUnverified: 'We could not check this schedule. Please try again in a few minutes.',
          noPayUrl: 'The payment page could not be created yet. Open the status page to continue your payment.',
        },
        status: {
          title: 'Booking Status',
          pendingTitle: 'Awaiting Payment',
          pendingBody: 'Complete your payment before the deadline (1 hour after booking). This page updates automatically once payment is received.',
          paidTitle: 'Payment Received',
          paidBody: 'A Google Calendar invite with the Google Meet link has been sent to your email.',
          meetPending: 'Your Google Meet invite will be sent to your email shortly.',
          expiredTitle: 'Payment Window Expired',
          expiredBody: 'The booking slot has been released. Please make a new booking.',
          rebook: 'Book Again',
          cancelledTitle: 'Booking Cancelled',
          cancelledBody: 'This booking has been cancelled. Contact us if you have any questions.',
          refundedTitle: 'Refunded',
          refundedBody: 'This booking has been refunded. Contact us if you have any questions.',
          checkStatus: 'Check Status',
          notFound: 'Booking not found.',
          loadError: 'Failed to load status. Try again.',
        },
        next: 'Next',
        back: 'Back',
      },
    },
    korporat: {
      meta: {
        title: 'Corporate Training & Employee Financial Wellness',
        description:
          'In-house financial training for employees — delivered by certified CFP® Financial Planners, with material that is light, relevant, and immediately practical.',
      },
      hero: {
        eyebrow: 'IN-HOUSE TRAINING & EMPLOYEE FINANCIAL WELLNESS',
        title: 'Boost Employee Wellbeing by Accelerating Financial Literacy',
        subtitle:
          'Employees who feel at ease about money tend to be more focused, productive, and loyal. Through TemanTumbuh’s in-house training, we help your team understand money in a way that’s light, relevant, and immediately practical.',
        cta: 'Request a Training Program',
        badges: [
          'Boosts employee engagement',
          'Officially certified CFP® trainers',
          'Topics tailored to your needs',
          'Relevant & practical material',
        ],
      },
      why: {
        eyebrow: 'WHY IT MATTERS',
        title: 'Why Does Financial Wellness Matter?',
        subtitle: 'Financially healthy employees are more productive and loyal assets.',
        stats: [
          { value: '78%', label: 'of employees feel stressed about money' },
          { value: '3 hrs', label: 'lost per week due to financial stress at work' },
          { value: '2.5×', label: 'more loyal — employees who feel financially secure' },
          { value: '↑40%', label: 'productivity boost with a financial wellness program' },
        ],
        note: 'The figures above summarize various global corporate financial wellness studies (PwC, EY, MetLife). The Indonesian context may vary, but the patterns are generally consistent.',
      },
      topics: {
        eyebrow: 'TRAINING TOPICS',
        title: 'Our Training Program Topics',
        subtitle:
          'Every module is built on in-depth research and delivered by certified CFP® trainers, with a light, interactive style — never a one-way presentation.',
        items: [
          { title: 'Employee Personal Finance Management', desc: 'Delivered in plain language that’s easy to grasp and ready to apply. Light, interactive, and engaging, so employees stay with it all the way to the end of the session.' },
          { title: 'Financial Planning Toward Retirement', desc: 'Includes deeply researched case studies and retirement preparation strategies, so your employees can plan for retirement with more peace of mind and direction.' },
          { title: 'Investment Education for Employees', desc: 'Our investment material is designed to be inclusive and beginner-friendly. We believe everyone can start investing to reach their financial goals, whatever their starting point.' },
          { title: 'Avoiding the Online Loan & Online Gambling Trap', desc: 'This often-taboo topic is covered in detail, up to date, and transparently — delivered in a way that’s eye-opening and empowering.' },
        ],
      },
      more: {
        eyebrow: 'MORE TOPICS',
        title: 'Additional Topics',
        subtitle: 'Tailored to your employee profile and HR/L&D objectives.',
        groups: [
          {
            title: 'Financial Wellness',
            audience: 'For employees at every level',
            items: [
              'Managing your salary wisely',
              'Financial planning for young professionals',
              'Financial freedom for the millennial generation',
              'Managing money without stress',
            ],
          },
          {
            title: 'Financial Planning',
            audience: 'Technical & practical',
            items: [
              'Budgeting & cash flow management',
              'Emergency fund & insurance planning',
              'Investing for beginners',
              'Retirement planning basics',
            ],
          },
          {
            title: 'Family Finance',
            audience: 'For working parents & senior employees',
            items: [
              'Financial planning for working parents',
              'Preparing a solid retirement fund',
              'Education fund planning for children',
              'A sustainable financial lifestyle',
            ],
          },
        ],
        format: 'Ideal delivery format: 40% material · 30% case studies · 30% Q&A — not a one-way presentation.',
      },
      gallery: {
        eyebrow: 'IN THE ROOM',
        title: 'Our Training & Webinar Gallery',
        subtitle: 'A look back at some of the corporate training sessions and webinars we have run.',
        placeholderNote: 'Photo coming soon',
        prev: 'Previous photo',
        next: 'Next photo',
        regionLabel: 'Training & webinar gallery',
        items: [
          { company: 'Bank Indonesia', session: 'Financial Planning Workshop & Simulation' },
          { company: 'Bank Indonesia', session: 'Financial Planning Workshop & Simulation' },
          { company: 'PT Indolab Utama', session: 'From Managing Your Salary to Your 2027 Financial Resolutions' },
          { company: 'PT Indolab Utama', session: 'From Managing Your Salary to Your 2027 Financial Resolutions' },
        ],
      },
      testimonials: {
        eyebrow: 'TESTIMONIALS',
        title: 'What Our Training Participants Say',
        subtitle: 'Direct feedback from employees and HR teams who have taken part in our financial training sessions.',
        items: [
          {
            quote: 'It was incredibly useful — it gave me a whole new perspective on managing my finances.',
            name: '',
            role: 'Assistant Director - BI',
            initials: 'A',
          },
          {
            quote: 'The speaker gave information that was thorough and completely open, which helped participants understand that financial planning is highly individual and case-by-case — it cannot be generalized. Participants came away with a clear, well-rounded understanding of financial planning, investing, retirement preparation, and other financial goals.',
            name: 'Bintang Rahani',
            role: 'Assistant Manager - BI',
            initials: 'BR',
          },
        ],
      },
      faq: {
        eyebrow: 'FAQ',
        title: 'Frequently Asked Questions',
        items: [
          { q: 'What is TemanTumbuh’s in-house training program?', a: 'A financial education program we deliver directly to employees at your company, either in person or online. The material is tailored to your employee profile and the goals of your HR/L&D team, so it’s genuinely relevant to your team’s needs.' },
          { q: 'Can the material be tailored to our company’s needs?', a: 'Yes. Before the session, we discuss with your HR team to understand the employee profile and the objectives you want to achieve. From there we build the most fitting material — not a one-size-fits-all package.' },
          { q: 'Who will deliver the training?', a: 'Sessions are led by certified CFP® Financial Planners, so the material is credible and proven, yet still delivered in a way that’s light and easy to digest.' },
          { q: 'How long is one training session?', a: 'Duration is flexible and adjustable — from a short single-session webinar to a full education series. We’ll help recommend the format that best fits your team’s needs and availability.' },
          { q: 'Can the training be held online?', a: 'Yes. The program can run online, offline (on-site), or hybrid, adapting to your company’s situation and preferences.' },
          { q: 'What is the ideal number of participants per session?', a: 'The participant count is quite flexible. We can adapt our approach for small groups or large audiences, while keeping the session interactive.' },
          { q: 'How do we request an in-house training program?', a: 'Simply reach us via WhatsApp at +62 818-0648-4635 and tell us what your team needs. We’ll help craft a program proposal with recommended topics, syllabus, and format.' },
        ],
      },
      finalCta: {
        title: 'Ready to boost your team’s financial wellness?',
        subtitle: 'Tell us what your team needs, and we’ll help craft a program proposal with recommended topics, syllabus, and format.',
        button: 'Request a Program via WhatsApp',
      },
    },
  },
};
