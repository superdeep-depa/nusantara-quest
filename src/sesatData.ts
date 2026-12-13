export type FallacySegment = {
  id: string
  text: string
  isFallacy: boolean
  explanation?: string
}

export type FallacyCase = {
  id: string
  levelNo: number
  tier: 1 | 2 | 3 | 4
  contextTitle: string
  speaker: string
  platform: string
  segments: FallacySegment[]
  fallacyOptions: {
    id: string
    name: string
    desc: string
    isCorrect: boolean
  }[]
  revisionOptions: {
    id: string
    text: string
    isCorrect: boolean
  }[]
  summaryNote: string
}

export type SesatLevel = {
  level: number
  title: string
  lives: number
  seconds: number
}

const BASE_CASES: Omit<FallacyCase, 'id' | 'levelNo' | 'tier'>[] = [
  {
    contextTitle: 'Diskusi Pemilihan Ketua OSIS',
    speaker: '@raka_opini',
    platform: 'Forum Diskusi Pelajar',
    segments: [
      { id: 's1', text: 'Program kerja literasi yang diusulkan calon nomor dua memang terdengar rapi di atas kertas. ', isFallacy: false },
      { id: 's2', text: 'Namun kita tidak perlu mendengarkan idenya karena tahun lalu ia pernah telat datang saat upacara bendera.', isFallacy: true, explanation: 'Menyerang kekurangan pribadi pembicara alih-alih menilai isi program kerjanya.' }
    ],
    fallacyOptions: [
      { id: 'f1', name: 'Ad Hominem (Menyerang Pribadi)', desc: 'Menolak argumen dengan menyerang karakter/masa lalu pembicara, bukan substansi idenya.', isCorrect: true },
      { id: 'f2', name: 'Bandwagon (Ikut Mayoritas)', desc: 'Menganggap sesuatu benar hanya karena banyak orang melakukannya.', isCorrect: false },
      { id: 'f3', name: 'Slippery Slope (Bola Salju)', desc: 'Mengasumsikan satu langkah kecil pasti berujung bencana besar.', isCorrect: false }
    ],
    revisionOptions: [
      { id: 'r1', text: 'Mari kita evaluasi kelayakan anggaran dan jadwal pelaksanaan program kerja tersebut secara objektif.', isCorrect: true },
      { id: 'r2', text: 'Semua calon ketua OSIS tidak pernah menepati janji apa pun.', isCorrect: false }
    ],
    summaryNote: 'Menilai gagasan harus berfokus pada isi dan kelayakan program, bukan menyerang kesalahan pribadi di masa lalu.'
  },
  {
    contextTitle: 'Debat Ekstrakurikuler Robotik',
    speaker: '@dina_kritis',
    platform: 'Majalah Dinding Digital',
    segments: [
      { id: 's1', text: 'Pembina mengusulkan agar latihan robotik difokuskan pada pemrograman sensor terlebih dahulu minggu ini. ', isFallacy: false },
      { id: 's2', text: 'Jadi pembina ingin membubarkan divisi desain mekanik dan melarang kita ikut lomba tahun ini!', isFallacy: true, explanation: 'Memelintir usulan fokus latihan menjadi klaim ekstrem membubarkan divisi.' }
    ],
    fallacyOptions: [
      { id: 'f1', name: 'Strawman (Orang-orangan Sawah)', desc: 'Membelokkan atau melebih-lebihkan argumen lawan agar lebih mudah diserang.', isCorrect: true },
      { id: 'f2', name: 'False Cause (Sebab Keliru)', desc: 'Menganggap dua hal yang berurutan pasti saling menyebabkan.', isCorrect: false },
      { id: 'f3', name: 'Appeal to Authority', desc: 'Mengandalkan nama tokoh tanpa data pendukung.', isCorrect: false }
    ],
    revisionOptions: [
      { id: 'r1', text: 'Bagaimana pembagian jadwal antara latihan pemrograman sensor dan penyelesaian rangka mekanik agar keduanya siap lomba?', isCorrect: true },
      { id: 'r2', text: 'Berarti semua anggota mekanik harus keluar dari sekolah sekarang juga.', isCorrect: false }
    ],
    summaryNote: 'Sesat pikir Strawman terjadi ketika pernyataan lawan diubah menjadi versi ekstrem yang tidak pernah diucapkan.'
  },
  {
    contextTitle: 'Komentar Aturan Ponsel di Kelas',
    speaker: '@galih_tech',
    platform: 'Kanal Aspirasi Siswa',
    segments: [
      { id: 's1', text: 'Sekolah mewajibkan ponsel disimpan di loker selama jam pelajaran berlangsung. ', isFallacy: false },
      { id: 's2', text: 'Jika aturan ini diterapkan, besok siswa pasti dilarang memakai kalkulator, lalu dilarang memakai laptop, dan sekolah kita akan kembali ke zaman batu!', isFallacy: true, explanation: 'Menghubungkan aturan ponsel dengan rantai akibat ekstrem tanpa bukti.' }
    ],
    fallacyOptions: [
      { id: 'f1', name: 'Slippery Slope (Lereng Licin)', desc: 'Mengklaim satu kejadian kecil akan memicu rangkaian akibat ekstrem tanpa bukti penghubung.', isCorrect: true },
      { id: 'f2', name: 'Ad Hominem (Menyerang Pribadi)', desc: 'Menyerang pembuat aturan secara personal.', isCorrect: false },
      { id: 'f3', name: 'Circular Reasoning', desc: 'Mengulang kesimpulan sebagai alasan.', isCorrect: false }
    ],
    revisionOptions: [
      { id: 'r1', text: 'Perlu pengecualian tertulis saat guru membutuhkan gawai atau laptop untuk praktik pembelajaran di kelas.', isCorrect: true },
      { id: 'r2', text: 'Semua peralatan elektronik di laboratorium juga pasti akan dihancurkan.', isCorrect: false }
    ],
    summaryNote: 'Slippery Slope melompat dari satu kebijakan wajar menuju skenario ekstrem tanpa dasar kausalitas.'
  },
  {
    contextTitle: 'Kolom Opini Pilihan Jurusan Kuliah',
    speaker: '@tara_kampus',
    platform: 'Blog Remaja Nusantara',
    segments: [
      { id: 's1', text: 'Banyak lulusan SMA sedang mempertimbangkan jurusan yang sesuai dengan minat dan potensi diri. ', isFallacy: false },
      { id: 's2', text: 'Karena 80% teman seangkatan memilih jurusan bisnis digital, pasti jurusan itulah satu-satunya pilihan yang tepat untuk semua orang.', isFallacy: true, explanation: 'Menjadikan pilihan mayoritas sebagai ukuran kebenaran mutlak bagi semua individu.' }
    ],
    fallacyOptions: [
      { id: 'f1', name: 'Bandwagon (Ikut-ikutan Mayoritas)', desc: 'Menyimpulkan sesuatu pasti benar atau terbaik hanya karena populer di kalangan banyak orang.', isCorrect: true },
      { id: 'f2', name: 'Strawman', desc: 'Memelintir pernyataan pihak lain.', isCorrect: false },
      { id: 'f3', name: 'Tu Quoque', desc: 'Membalas kritik dengan menuduh lawan melakukan hal serupa.', isCorrect: false }
    ],
    revisionOptions: [
      { id: 'r1', text: 'Tren peminat bisa menjadi referensi, tetapi pemilihan jurusan tetap perlu disesuaikan dengan minat, kemampuan, dan rencana karier masing-masing.', isCorrect: true },
      { id: 'r2', text: 'Jurusan yang peminatnya sedikit pasti tidak memiliki lapangan kerja sama sekali.', isCorrect: false }
    ],
    summaryNote: 'Popularitas sebuah pilihan tidak otomatis menjadikannya paling cocok untuk setiap orang.'
  },
  {
    contextTitle: 'Forum Kebijakan Lingkungan Kota',
    speaker: '@bima_kota',
    platform: 'Suara Warga Muda',
    segments: [
      { id: 's1', text: 'Pemerintah kota sedang mengkaji keseimbangan antara ruang terbuka hijau dan pembangunan jalur sepeda. ', isFallacy: false },
      { id: 's2', text: 'Pilihannya hanya dua: dukung pembangunan kota modern atau biarkan kota kita tertinggal tanpa kemajuan sama sekali!', isFallacy: true, explanation: 'Memaksa hanya dua pilihan ekstrem padahal tersedia solusi kompromi.' }
    ],
    fallacyOptions: [
      { id: 'f1', name: 'False Dilemma (Dikotomi Palsu)', desc: 'Menyajikan hanya dua pilihan hitam-putih seolah tidak ada jalan tengah atau alternatif lain.', isCorrect: true },
      { id: 'f2', name: 'Bandwagon', desc: 'Mengikuti suara terbanyak.', isCorrect: false },
      { id: 'f3', name: 'Hasty Generalization', desc: 'Menarik kesimpulan dari sampel terlalu kecil.', isCorrect: false }
    ],
    revisionOptions: [
      { id: 'r1', text: 'Pembangunan transportasi modern dapat dirancang terintegrasi dengan penambahan ruang terbuka hijau di sepanjang koridor kota.', isCorrect: true },
      { id: 'r2', text: 'Semua taman kota harus diubah menjadi jalan raya agar kota maju.', isCorrect: false }
    ],
    summaryNote: 'False Dilemma menyembunyikan opsi jalan tengah yang memadukan dua kepentingan secara seimbang.'
  },
  {
    contextTitle: 'Ulasan Kafe Belajar Baru',
    speaker: '@nisa_review',
    platform: 'Komunitas Pelajar',
    segments: [
      { id: 's1', text: 'Aku baru pertama kali datang ke ruang baca komunitas hari ini selama 10 menit. ', isFallacy: false },
      { id: 's2', text: 'Karena satu kursi di pojok agak berderit, berarti seluruh fasilitas di tempat ini buruk dan tidak layak dikunjungi.', isFallacy: true, explanation: 'Menarik kesimpulan menyeluruh dari satu pengalaman kecil.' }
    ],
    fallacyOptions: [
      { id: 'f1', name: 'Hasty Generalization (Generalisasi Terburu-buru)', desc: 'Menyimpulkan keseluruhan hal hanya dari satu atau sedikit contoh yang tidak mewakili.', isCorrect: true },
      { id: 'f2', name: 'Slippery Slope', desc: 'Memprediksi bencana berantai.', isCorrect: false },
      { id: 'f3', name: 'Ad Hominem', desc: 'Menyerang karakter individu.', isCorrect: false }
    ],
    revisionOptions: [
      { id: 'r1', text: 'Secara umum pencahayaan dan koleksi bukunya baik, hanya satu kursi di sudut yang perlu diperbaiki pengelola.', isCorrect: true },
      { id: 'r2', text: 'Semua perpustakaan di kota ini pasti memiliki kursi rusak.', isCorrect: false }
    ],
    summaryNote: 'Satu contoh kecil tidak cukup untuk menilai keseluruhan kualitas suatu tempat atau kelompok.'
  },
  {
    contextTitle: 'Diskusi Kebiasaan Belajar Sebelum Ujian',
    speaker: '@farhan_study',
    platform: 'Grup Belajar SMA',
    segments: [
      { id: 's1', text: 'Kemarin malam aku memakai pulpen berwarna ungu saat mengerjakan latihan fisika, dan hari ini nilaiku naik. ', isFallacy: false },
      { id: 's2', text: 'Terbukti pulpen ungu itulah yang membuat nilai fisikaku meningkat drastis!', isFallacy: true, explanation: 'Menganggap urutan kejadian sebagai hubungan sebab-akibat tanpa dasar.' }
    ],
    fallacyOptions: [
      { id: 'f1', name: 'Post Hoc / False Cause (Sebab Keliru)', desc: 'Mengira kejadian A menyebabkan kejadian B hanya karena A terjadi lebih dulu.', isCorrect: true },
      { id: 'f2', name: 'False Dilemma', desc: 'Memaksa dua pilihan ekstrem.', isCorrect: false },
      { id: 'f3', name: 'Strawman', desc: 'Membelokkan argumen lawan.', isCorrect: false }
    ],
    revisionOptions: [
      { id: 'r1', text: 'Peningkatan nilai terjadi karena latihan soal yang rutin dikerjakan sebelum ujian, bukan karena warna pulpen.', isCorrect: true },
      { id: 'r2', text: 'Semua siswa wajib mengganti tinta pulpen menjadi ungu agar lulus ujian.', isCorrect: false }
    ],
    summaryNote: 'Korelasi atau urutan waktu belum tentu menunjukkan hubungan sebab-akibat yang sah.'
  },
  {
    contextTitle: 'Debat Kebiasaan Membaca Buku Fisik vs Digital',
    speaker: '@sari_literasi',
    platform: 'Klub Buku Nusantara',
    segments: [
      { id: 's1', text: 'Banyak pembaca menyukai buku cetak karena mudah diberi catatan pinggir. ', isFallacy: false },
      { id: 's2', text: 'Jadi buku cetak pasti jauh lebih bermutu karena memang buku cetak adalah satu-satunya bacaan yang berkualitas.', isFallacy: true, explanation: 'Argumen berputar: kesimpulan hanya mengulang klaim awal tanpa bukti.' }
    ],
    fallacyOptions: [
      { id: 'f1', name: 'Circular Reasoning (Penalaran Melingkar)', desc: 'Menggunakan kesimpulan itu sendiri sebagai premis/alasan pembuktian.', isCorrect: true },
      { id: 'f2', name: 'Bandwagon', desc: 'Mengikuti pilihan banyak orang.', isCorrect: false },
      { id: 'f3', name: 'Ad Hominem', desc: 'Menyerang pribadi lawan.', isCorrect: false }
    ],
    revisionOptions: [
      { id: 'r1', text: 'Buku cetak memudahkan pembaca mengingat tata letak halaman tanpa distraksi notifikasi layar, sementara buku digital unggul dalam kepraktisan pencarian kata.', isCorrect: true },
      { id: 'r2', text: 'Buku digital tidak mungkin berisi ilmu pengetahuan.', isCorrect: false }
    ],
    summaryNote: 'Penalaran melingkar tidak memberi bukti baru selain mengulang pernyataan awal dengan kata berbeda.'
  }
]

export const SESAT_CASES: FallacyCase[] = Array.from({ length: 20 }, (_, idx) => {
  const base = BASE_CASES[idx % BASE_CASES.length]
  const lv = idx + 1
  const tier: 1 | 2 | 3 | 4 = lv <= 5 ? 1 : lv <= 10 ? 2 : lv <= 15 ? 3 : 4
  return {
    ...base,
    id: `sp${String(lv).padStart(2, '0')}`,
    levelNo: lv,
    tier,
    contextTitle: `${base.contextTitle} · Kasus #${lv}`,
  }
})

export const SESAT_LEVELS: SesatLevel[] = SESAT_CASES.map((c, idx) => ({
  level: c.levelNo,
  title: c.contextTitle,
  lives: c.levelNo >= 18 ? 2 : 3,
  seconds: c.levelNo <= 2 ? 0 : Math.max(55, 115 - idx * 3),
}))
