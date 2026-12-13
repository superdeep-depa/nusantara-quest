export type VerdictType = 'FAKTA' | 'OPINI' | 'HOAKS'

export type PostSegment = {
  text: string
  clue?: {
    id: string
    label: string
    hint: string
    isSuspicious: boolean
  }
}

export type HoaxCase = {
  id: string
  tier: 1 | 2 | 3 | 4
  platform: 'MedsosGram' | 'ChatGrup' | 'BeritaKilat' | 'VideoViral'
  category: string
  author: string
  handle: string
  verified?: boolean
  timeAgo: string
  badge: string
  segments: PostSegment[]
  sourceCheck: {
    domain: string
    status: 'Terverifikasi' | 'Tidak Dikenal' | 'Palsu / Tiruan' | 'Akun Pribadi'
    detail: string
  }
  netizenComments: {
    user: string
    text: string
  }[]
  detectiveTip: string
  verdict: VerdictType
  explanation: string
}

export type HoaxLevel = {
  level: number
  title: string
  casesCount: number
  lives: number
  seconds: number
  minCluesRequired: number
  tiers: (1 | 2 | 3 | 4)[]
}

export const HOAX_LEVELS: HoaxLevel[] = [
  { level: 1, title: 'Warga Baru Medsos', casesCount: 3, lives: 3, seconds: 0, minCluesRequired: 1, tiers: [1] },
  { level: 2, title: 'Pembaca Teliti', casesCount: 3, lives: 3, seconds: 0, minCluesRequired: 1, tiers: [1] },
  { level: 3, title: 'Anti Broadcast Palsu', casesCount: 4, lives: 3, seconds: 0, minCluesRequired: 1, tiers: [1] },
  { level: 4, title: 'Pemburu Clickbait', casesCount: 4, lives: 3, seconds: 0, minCluesRequired: 2, tiers: [1, 2] },
  { level: 5, title: 'Penjaga Grup Keluarga', casesCount: 4, lives: 3, seconds: 120, minCluesRequired: 2, tiers: [1, 2] },
  { level: 6, title: 'Detektif Siber Junior', casesCount: 4, lives: 3, seconds: 115, minCluesRequired: 2, tiers: [2] },
  { level: 7, title: 'Pembeda Fakta & Opini', casesCount: 5, lives: 3, seconds: 110, minCluesRequired: 2, tiers: [2] },
  { level: 8, title: 'Cek Domain Andal', casesCount: 5, lives: 3, seconds: 105, minCluesRequired: 2, tiers: [2] },
  { level: 9, title: 'Analis Konten Viral', casesCount: 5, lives: 3, seconds: 100, minCluesRequired: 2, tiers: [2, 3] },
  { level: 10, title: 'Detektif Siber Senior', casesCount: 5, lives: 3, seconds: 95, minCluesRequired: 2, tiers: [2, 3] },
  { level: 11, title: 'Penyelidik Data', casesCount: 5, lives: 2, seconds: 95, minCluesRequired: 2, tiers: [3] },
  { level: 12, title: 'Anti Manipulasi Konteks', casesCount: 6, lives: 2, seconds: 90, minCluesRequired: 2, tiers: [3] },
  { level: 13, title: 'Pemburu Phishing', casesCount: 6, lives: 2, seconds: 90, minCluesRequired: 2, tiers: [3] },
  { level: 14, title: 'Analis Fakta Utama', casesCount: 6, lives: 2, seconds: 85, minCluesRequired: 3, tiers: [3, 4] },
  { level: 15, title: 'Pakar Verifikasi', casesCount: 6, lives: 2, seconds: 85, minCluesRequired: 3, tiers: [3, 4] },
  { level: 16, title: 'Komandan Cek Fakta', casesCount: 6, lives: 2, seconds: 80, minCluesRequired: 3, tiers: [4] },
  { level: 17, title: 'Ahli Forensik Digital', casesCount: 7, lives: 2, seconds: 80, minCluesRequired: 3, tiers: [4] },
  { level: 18, title: 'Penjaga Nalar Kritis', casesCount: 7, lives: 2, seconds: 75, minCluesRequired: 3, tiers: [3, 4] },
  { level: 19, title: 'Elit Anti-Disinformasi', casesCount: 7, lives: 1, seconds: 75, minCluesRequired: 3, tiers: [4] },
  { level: 20, title: 'Master Pemburu Hoaks', casesCount: 8, lives: 1, seconds: 70, minCluesRequired: 3, tiers: [2, 3, 4] },
]

export const HOAX_CASES: HoaxCase[] = [
  {
    id: 'c1', tier: 1, platform: 'ChatGrup', category: 'Kesehatan',
    author: 'Info Sehat Keluarga', handle: 'Diteruskan berkali-kali', timeAgo: 'Baru saja', badge: '💬 Pesan Berantai',
    segments: [
      { text: '🚨 SEBARKAN SEBELUM DIHAPUS!! ', clue: { id: 'c1-1', label: 'Kalimat Provokatif & Mendesak', hint: 'Ajakan panik untuk segera menyebarkan pesan adalah ciri khas hoaks berantai.', isSuspicious: true } },
      { text: 'Minum air rebusan daun sirih dicampur garam dapur terbukti ' },
      { text: 'menyembuhkan segala jenis penyakit dalam 1 jam tanpa perlu ke dokter! ', clue: { id: 'c1-2', label: 'Klaim Medis Berlebihan', hint: 'Tidak ada satu ramuan pun yang secara ilmiah menyembuhkan semua penyakit dalam 1 jam.', isSuspicious: true } },
      { text: 'Info dari profesor luar negeri yang dirahasiakan.', clue: { id: 'c1-3', label: 'Sumber Anonim Tidak Jelas', hint: 'Menyebut "profesor luar negeri" tanpa nama, institusi, atau jurnal ilmiah.', isSuspicious: true } }
    ],
    sourceCheck: { domain: 'Tidak ada tautan sumber', status: 'Tidak Dikenal', detail: 'Pesan berantai tanpa rujukan Kementerian Kesehatan, WHO, maupun jurnal medis terverifikasi.' },
    netizenComments: [
      { user: '@dokter_muda', text: 'Hati-hati, klaim "sembuhkan segala penyakit" itu hoaks medis klasik!' },
      { user: '@budi_santoso', text: 'Ini sudah beredar sejak lama dengan teks yang sama persis.' }
    ],
    detectiveTip: 'Perhatikan tanda seru berlebihan, ajakan "sebarkan sebelum dihapus", serta klaim pengobatan instan tanpa nama dokter/institusi.',
    verdict: 'HOAKS',
    explanation: 'Postingan ini adalah HOAKS kesehatan. Cirinya: memakai huruf kapital mendesak, klaim tidak masuk akal ("sembuhkan segala penyakit dalam 1 jam"), dan mencatut sumber anonim.'
  },
  {
    id: 'c2', tier: 1, platform: 'BeritaKilat', category: 'Sains & Cuaca',
    author: 'Info BMKG Resmi', handle: '@infoBMKG', verified: true, timeAgo: '2 jam lalu', badge: '🌦️ Peringatan Cuaca',
    segments: [
      { text: 'Prakiraan Cuaca: ' },
      { text: 'BMKG memprakirakan potensi hujan sedang hingga lebat di sebagian wilayah Jawa Barat pada sore hingga malam hari. ', clue: { id: 'c2-1', label: 'Data & Istilah Meteorologi Jelas', hint: 'Menggunakan istilah prakiraan cuaca standar dan cakupan wilayah yang spesifik.', isSuspicious: false } },
      { text: 'Masyarakat diimbau membawa payung dan mewaspadai genangan air. ' },
      { text: 'Pantau pembaruan resmi melalui situs bmkg.go.id.', clue: { id: 'c2-2', label: 'Domain Resmi Pemerintah (.go.id)', hint: 'Tautan mengarah ke domain resmi lembaga negara bmkg.go.id.', isSuspicious: false } }
    ],
    sourceCheck: { domain: 'bmkg.go.id', status: 'Terverifikasi', detail: 'Akun resmi Badan Meteorologi, Klimatologi, dan Geofisika dengan domain pemerintah .go.id.' },
    netizenComments: [
      { user: '@rani_bdg', text: 'Makasih infonya min, siap sedia jas hujan sebelum pulang sekolah.' },
      { user: '@fajar_weather', text: 'Sudah dicek di aplikasi Info BMKG, datanya sesuai.' }
    ],
    detectiveTip: 'Cek tanda centang verifikasi, bahasa yang tenang dan informatif, serta alamat situs resmi berakhiran .go.id.',
    verdict: 'FAKTA',
    explanation: 'Informasi ini adalah FAKTA karena dirilis oleh akun resmi BMKG, menggunakan bahasa informatif tanpa clickbait, dan merujuk pada domain pemerintah bmkg.go.id.'
  },
  {
    id: 'c3', tier: 1, platform: 'MedsosGram', category: 'Gaya Hidup & Sekolah',
    author: 'Dina Pelajar', handle: '@dina.catatan', timeAgo: '45 menit lalu', badge: '💭 Curhat & Pandangan',
    segments: [
      { text: 'Menurutku pribadi, ', clue: { id: 'c3-1', label: 'Penanda Sudut Pandang Pribadi', hint: 'Frasa "Menurutku pribadi" menunjukkan penilaian subjektif penulis.', isSuspicious: false } },
      { text: 'belajar kelompok di perpustakaan sekolah jauh lebih seru daripada belajar sendirian di kamar. ', clue: { id: 'c3-2', label: 'Kata Sifat Penilaian ("jauh lebih seru")', hint: 'Kata "seru" adalah selera atau perasaan tiap orang yang bisa berbeda-beda.', isSuspicious: false } },
      { text: 'Kalau menurut kalian lebih enak belajar sendiri atau bareng teman?' }
    ],
    sourceCheck: { domain: 'Akun Personal (@dina.catatan)', status: 'Akun Pribadi', detail: 'Unggahan berisi pendapat pribadi pengguna mengenai kebiasaan belajar, bukan klaim berita.' },
    netizenComments: [
      { user: '@dimas_k', text: 'Kalau aku malah lebih fokus belajar sendiri sambil dengar musik.' },
      { user: '@sari_n', text: 'Setuju sih, kalau bareng teman bisa saling tanya soal yang susah!' }
    ],
    detectiveTip: 'Bedakan antara informasi yang bisa dibuktikan benar/salah dengan perasaan, selera, atau pendapat seseorang.',
    verdict: 'OPINI',
    explanation: 'Postingan ini adalah OPINI karena menyampaikan selera dan pandangan pribadi ("menurutku", "lebih seru") yang tidak bisa diukur sebagai fakta mutlak maupun kebohongan.'
  },
  {
    id: 'c4', tier: 1, platform: 'MedsosGram', category: 'Teknologi & Promo',
    author: 'Bagi-Bagi Kuota Gratis', handle: '@kuota_nasional_2026', timeAgo: '15 menit lalu', badge: '🎁 Giveaway Mencurigakan',
    segments: [
      { text: 'SELAMAT! Pemerintah membagikan kuota internet 100GB gratis untuk semua pelajar! ', clue: { id: 'c4-1', label: 'Iming-iming Hadiah Terlalu Menggiurkan', hint: 'Penawaran kuota besar gratis tanpa syarat resmi sering dipakai untuk jebakan phishing.', isSuspicious: true } },
      { text: 'Segera klaim dengan mengisi nama lengkap, nomor HP, dan kode OTP kamu di ', clue: { id: 'c4-2', label: 'Permintaan Data Sensitif & Kode OTP', hint: 'Instansi resmi TIDAK PERNAH meminta kode OTP atau kata sandi untuk pembagian bantuan.', isSuspicious: true } },
      { text: 'http://klaim-kuota-gratis-resmi.blogspot.xyz', clue: { id: 'c4-3', label: 'Alamat Situs Palsu / Tidak Resmi', hint: 'Menggunakan domain gratisan (.blogspot.xyz), bukan situs resmi pemerintah (.go.id).', isSuspicious: true } }
    ],
    sourceCheck: { domain: 'klaim-kuota-gratis-resmi.blogspot.xyz', status: 'Palsu / Tiruan', detail: 'Domain tidak resmi dan terindikasi tautan pencurian akun (phishing) karena meminta kode OTP.' },
    netizenComments: [
      { user: '@siber_aman', text: 'JANGAN KLIK! Kode OTP itu rahasia, kalau dikasih akun WA/medsos bisa dibajak!' },
      { user: '@eko_prasetio', text: 'Program resmi pemerintah tidak pernah pakai domain .xyz.' }
    ],
    detectiveTip: 'Periksa alamat URL dengan teliti. Permintaan kode OTP adalah tanda bahaya penipuan digital (phishing).',
    verdict: 'HOAKS',
    explanation: 'Ini adalah HOAKS bermodus phishing. Penipu mencatut nama pemerintah, memakai domain gratisan mencurigakan, dan meminta kode OTP untuk mengambil alih akun korban.'
  },
  {
    id: 'c5', tier: 2, platform: 'BeritaKilat', category: 'Literasi & Pendidikan',
    author: 'Perpustakaan Nasional RI', handle: '@perpusnas1', verified: true, timeAgo: '4 jam lalu', badge: '📚 Info Layanan Publik',
    segments: [
      { text: 'Layanan Perpustakaan Nasional RI di Jalan Medan Merdeka Selatan, Jakarta Pusat, ' },
      { text: 'tetap buka pada akhir pekan (Sabtu–Minggu) pukul 09.00–16.00 WIB. ', clue: { id: 'c5-1', label: 'Informasi Jadwal & Lokasi Spesifik', hint: 'Mencantumkan alamat dan jam operasional resmi yang dapat diverifikasi.', isSuspicious: false } },
      { text: 'Pengunjung dapat mendaftar keanggotaan secara gratis melalui aplikasi BintangPusnas Edu.', clue: { id: 'c5-2', label: 'Layanan Resmi Terverifikasi', hint: 'Aplikasi BintangPusnas Edu adalah layanan resmi Perpusnas RI.', isSuspicious: false } }
    ],
    sourceCheck: { domain: 'perpusnas.go.id', status: 'Terverifikasi', detail: 'Akun resmi Perpustakaan Nasional Republik Indonesia yang terverifikasi.' },
    netizenComments: [
      { user: '@alya_baca', text: 'Minggu lalu aku ke sana, memang buka sampai jam 4 sore dan daftarnya gratis.' },
      { user: '@hendra_jkt', text: 'Pemandangannya bagus banget buat baca buku!' }
    ],
    detectiveTip: 'Informasi layanan publik dari akun lembaga resmi dengan detail waktu dan tempat yang jelas merupakan fakta.',
    verdict: 'FAKTA',
    explanation: 'Ini adalah FAKTA. Informasi berasal dari akun resmi Perpustakaan Nasional RI dengan rincian lokasi, jam buka, dan layanan yang akurat.'
  },
  {
    id: 'c6', tier: 2, platform: 'MedsosGram', category: 'Teknologi & Budaya',
    author: 'Raka Tech Talk', handle: '@rakatechtalk', timeAgo: '3 jam lalu', badge: '🎙️ Kolom Komentar',
    segments: [
      { text: 'Menurut saya, ', clue: { id: 'c6-1', label: 'Ungkapan Pendapat Subjektif', hint: 'Kata "Menurut saya" menandai opini penulis terhadap suatu fenomena.', isSuspicious: false } },
      { text: 'penggunaan kecerdasan buatan (AI) di sekolah sebaiknya dibatasi hanya untuk mencari ide, bukan untuk mengerjakan seluruh tugas siswa. ', clue: { id: 'c6-2', label: 'Kata Anjuran ("sebaiknya")', hint: 'Kata "sebaiknya" menunjukkan usulan atau sikap nilai, bukan pernyataan fakta empiris.', isSuspicious: false } },
      { text: 'Kalau terlalu bergantung pada AI, kemampuan berpikir kritis pelajar bisa menurun.' }
    ],
    sourceCheck: { domain: 'Akun Kreator (@rakatechtalk)', status: 'Akun Pribadi', detail: 'Tulisan berbentuk gagasan atau pandangan pribadi tentang etika penggunaan AI di sekolah.' },
    netizenComments: [
      { user: '@guru_informatika', text: 'Setuju, AI harusnya jadi alat bantu belajar, bukan pengganti proses berpikir.' },
      { user: '@nadia_sma', text: 'Tapi kalau dipakai buat latihan soal dan diskusi, AI sangat membantu kok.' }
    ],
    detectiveTip: 'Kalimat yang berisi saran ("sebaiknya", "harus", "menurut saya") adalah opini/argumen, bukan berita bohong.',
    verdict: 'OPINI',
    explanation: 'Postingan ini adalah OPINI yang logis. Penulis menyampaikan pandangannya tentang batasan penggunaan AI di sekolah menggunakan kata "menurut saya" dan "sebaiknya".'
  },
  {
    id: 'c7', tier: 2, platform: 'VideoViral', category: 'Astronomi & Sains',
    author: 'Fakta Dunia Unik', handle: '@faktadunia_99', timeAgo: '5 jam lalu', badge: '🪐 Klaim Sains Viral',
    segments: [
      { text: 'FENOMENA LANGKA! Malam ini pukul 00.30 WIB, ' },
      { text: 'Planet Mars akan terlihat sebesar Bulan Purnama di langit Indonesia! ', clue: { id: 'c7-1', label: 'Klaim Astronomi Mustahil', hint: 'Jarak Mars jutaan kilometer dari Bumi; secara fisika tidak mungkin tampak sebesar Bulan.', isSuspicious: true } },
      { text: 'Kejadian ini hanya terjadi 1.000 tahun sekali, jangan sampai terlewat!', clue: { id: 'c7-2', label: 'Hoaks Berulang (Mars Hoax)', hint: 'Narasi "Mars sebesar Bulan" adalah hoaks internet lama yang berulang setiap tahun.', isSuspicious: true } }
    ],
    sourceCheck: { domain: 'Akun Hiburan tanpa rujukan BRIN/NASA', status: 'Tidak Dikenal', detail: 'Lembaga antariksa berulang kali membantah klaim Mars tampak sebesar Bulan.' },
    netizenComments: [
      { user: '@klub_astronomi', text: 'Hoaks legendaris! Dari dulu Mars cuma terlihat seperti titik bintang kemerahan terang.' },
      { user: '@tania_sky', text: 'Kalau Mars sebesar Bulan, gravitasi Bumi bakal kacau balau!' }
    ],
    detectiveTip: 'Gunakan logika sains dasar dan cek apakah lembaga antariksa resmi pernah mengumumkan hal tersebut.',
    verdict: 'HOAKS',
    explanation: 'Ini adalah HOAKS sains klasik. Dari Bumi, Planet Mars hanya tampak seperti titik cahaya kemerahan dan tidak pernah bisa terlihat sebesar Bulan Purnama.'
  },
  {
    id: 'c8', tier: 3, platform: 'BeritaKilat', category: 'Lingkungan & Data',
    author: 'Jurnal Hijau Nusantara', handle: '@jurnalhijau.id', verified: true, timeAgo: '6 jam lalu', badge: '🌱 Laporan Riset',
    segments: [
      { text: 'Berdasarkan data Sistem Informasi Pengelolaan Sampah Nasional (SIPSN) KLHK, ', clue: { id: 'c8-1', label: 'Rujukan Basis Data Resmi', hint: 'Menyebutkan sumber data spesifik dan dapat ditelusuri (SIPSN KLHK).', isSuspicious: false } },
      { text: 'komposisi sampah di Indonesia masih didominasi oleh sisa makanan dan sampah plastik. ' },
      { text: 'Pemilahan sampah dari rumah tangga menjadi salah satu langkah yang didorong pemerintah daerah untuk mengurangi beban TPA.', clue: { id: 'c8-2', label: 'Penyajian Fakta Berimbang', hint: 'Informasi disampaikan secara objektif tanpa melebih-lebihkan angka atau menyalahkan pihak tertentu.', isSuspicious: false } }
    ],
    sourceCheck: { domain: 'sipsn.menlhk.go.id', status: 'Terverifikasi', detail: 'Data sesuai dengan laporan resmi pengelolaan sampah nasional.' },
    netizenComments: [
      { user: '@bank_sampah_kita', text: 'Betul banget, di bank sampah kami juga paling banyak sampah kemasan plastik dan organik.' },
      { user: '@rizky_env', text: 'Datanya bisa langsung dicek di website SIPSN.' }
    ],
    detectiveTip: 'Berita yang mencantumkan nama lembaga dan basis data resmi yang bisa diverifikasi ulang cenderung kredibel.',
    verdict: 'FAKTA',
    explanation: 'Postingan ini adalah FAKTA karena merujuk pada data resmi SIPSN secara akurat dan proporsional.'
  },
  {
    id: 'c9', tier: 3, platform: 'VideoViral', category: 'Teknologi & Keamanan',
    author: 'Kabar Teknologi Viral', handle: '@kabartech_viral', timeAgo: '1 jam lalu', badge: '⚠️ Peringatan Palsu',
    segments: [
      { text: 'HATI-HATI! Mulai besok aplikasi pesan akan berubah warna menjadi merah dan ' },
      { text: 'mengenakan biaya Rp50.000 per bulan jika kamu tidak meneruskan pesan ini ke 10 kontak! ', clue: { id: 'c9-1', label: 'Ancaman Berbayar Berantai', hint: 'Meneruskan pesan ke 10 kontak tidak pernah menjadi syarat teknis aplikasi mana pun.', isSuspicious: true } },
      { text: 'Segera kirim sekarang agar akunmu tetap gratis selamanya!', clue: { id: 'c9-2', label: 'Pola Hoaks Chain Message', hint: 'Memanfaatkan rasa takut kehilangan layanan gratis agar pengguna menyebarkan pesan.', isSuspicious: true } }
    ],
    sourceCheck: { domain: 'Tidak ada pengumuman resmi aplikasi', status: 'Tidak Dikenal', detail: 'Layanan pesan instan tidak pernah menerapkan syarat "kirim ke 10 teman agar gratis".' },
    netizenComments: [
      { user: '@andi_dev', text: 'Ini hoaks jadul yang didaur ulang lagi.' },
      { user: '@maya_tekno', text: 'Jangan diteruskan, malah bikin grup jadi spam!' }
    ],
    detectiveTip: 'Setiap pesan yang mengancam "kirim ke X orang agar tidak berbayar/terhapus" hampir pasti adalah hoaks berantai.',
    verdict: 'HOAKS',
    explanation: 'Ini adalah HOAKS berantai klasik. Perusahaan aplikasi tidak pernah menentukan tarif layanan berdasarkan jumlah pesan yang diteruskan pengguna ke kontak lain.'
  },
  {
    id: 'c10', tier: 3, platform: 'MedsosGram', category: 'Olahraga & Hiburan',
    author: 'Pojok Bola Nusantara', handle: '@pojokbola_nusantara', timeAgo: '3 jam lalu', badge: '⚽ Analisis Pertandingan',
    segments: [
      { text: 'Timnas Indonesia bermain penuh semangat saat melawan Jepang malam tadi. ' },
      { text: 'Menurut pandangan saya, lini tengah kita tampil jauh lebih solid di babak kedua dan layak mendapat nilai 8,5 dari 10. ', clue: { id: 'c10-1', label: 'Penilaian & Skor Subjektif', hint: 'Pemberian nilai 8,5/10 dan istilah "jauh lebih solid" adalah penilaian pribadi pengamat.', isSuspicious: false } },
      { text: 'Pelatih sebaiknya mempertahankan formasi ini untuk laga berikutnya.', clue: { id: 'c10-2', label: 'Rekomendasi Pribadi Penulis', hint: 'Saran strategi kepada pelatih merupakan bentuk opini penggemar/analis.', isSuspicious: false } }
    ],
    sourceCheck: { domain: 'Akun Komunitas Sepak Bola', status: 'Akun Pribadi', detail: 'Unggahan berisi ulasan pertandingan dan penilaian subjektif dari sudut pandang penonton.' },
    netizenComments: [
      { user: '@garuda_fans', text: 'Kalau menurutku lini belakang yang paling layak dapat nilai 9!' },
      { user: '@bagas_sport', text: 'Setuju, babak kedua transisi serangannya jauh lebih rapi.' }
    ],
    detectiveTip: 'Ulasan pertandingan, rating pemain versi netizen, dan saran strategi adalah opini, bukan fakta statistik maupun hoaks.',
    verdict: 'OPINI',
    explanation: 'Postingan ini adalah OPINI karena berisi ulasan subjektif, pemberian skor versi penulis sendiri, serta saran strategi pertandingan.'
  },
  {
    id: 'c11', tier: 4, platform: 'BeritaKilat', category: 'Keuangan & Ekonomi',
    author: 'Otoritas Jasa Keuangan', handle: '@ojkindonesia', verified: true, timeAgo: '5 jam lalu', badge: '🛡️ Edukasi Keuangan',
    segments: [
      { text: 'OJK mengingatkan masyarakat agar mewaspadai pinjaman online ilegal yang menawarkan pencairan dana melalui pesan pribadi (SMS/WhatsApp). ', clue: { id: 'c11-1', label: 'Peringatan Resmi Lembaga Pengawas', hint: 'Lembaga keuangan legal dilarang menawarkan pinjaman lewat pesan pribadi tanpa persetujuan.', isSuspicious: false } },
      { text: 'Cek legalitas lembaga keuangan melalui layanan Kontak OJK 157 atau kanal resmi OJK.', clue: { id: 'c11-2', label: 'Layanan Resmi Terverifikasi', hint: 'Kontak OJK 157 adalah kanal resmi pengaduan dan pengecekan OJK.', isSuspicious: false } }
    ],
    sourceCheck: { domain: 'ojk.go.id', status: 'Terverifikasi', detail: 'Akun resmi Otoritas Jasa Keuangan Republik Indonesia.' },
    netizenComments: [
      { user: '@literasi_uang', text: 'Penting banget disimpan nomor 157-nya biar keluarga tidak tertipu pinjol ilegal.' },
      { user: '@doni_k', text: 'Memang sering masuk pesan tawaran pinjaman mencurigakan, langsung aku blokir.' }
    ],
    detectiveTip: 'Waspadai hoaks yang meniru pengumuman resmi; bandingkan nomor kontak dan akun dengan kanal resmi lembaga.',
    verdict: 'FAKTA',
    explanation: 'Informasi ini adalah FAKTA yang dikeluarkan langsung oleh akun terverifikasi OJK dengan nomor layanan resmi Kontak OJK 157.'
  },
  {
    id: 'c12', tier: 4, platform: 'BeritaKilat', category: 'Pendidikan & Beasiswa',
    author: 'Info Beasiswa Pelajar', handle: '@beasiswa_pelajar_id', timeAgo: '30 menit lalu', badge: '🎓 Pengumuman Mencurigakan',
    segments: [
      { text: 'RESMI DIBUKA! Bantuan Dana Pendidikan Rp3.500.000 untuk seluruh siswa SMP, SMA, dan Mahasiswa tanpa syarat nilai rapor! ', clue: { id: 'c12-1', label: 'Syarat Tidak Masuk Akal ("Tanpa Syarat")', hint: 'Program beasiswa resmi selalu memiliki mekanisme seleksi dan persyaratan administratif yang jelas.', isSuspicious: true } },
      { text: 'Pendaftaran hanya dibuka hari ini sampai pukul 18.00 WIB dengan mentransfer biaya administrasi Rp75.000 ', clue: { id: 'c12-2', label: 'Pungutan Biaya Administrasi', hint: 'Beasiswa resmi pemerintah TIDAK PERNAH memungut biaya pendaftaran atau administrasi dari peserta.', isSuspicious: true } },
      { text: 'ke rekening panitia yang tertera di formulir bit.ly/daftar-dana-siswa26.', clue: { id: 'c12-3', label: 'Tautan Pemendek & Rekening Pribadi', hint: 'Menggunakan tautan bit.ly tak resmi dan meminta transfer ke rekening panitia.', isSuspicious: true } }
    ],
    sourceCheck: { domain: 'bit.ly/daftar-dana-siswa26 (Akun Tiruan)', status: 'Palsu / Tiruan', detail: 'Akun tidak memiliki centang verifikasi dan bukan kanal resmi pendidikan.' },
    netizenComments: [
      { user: '@osissma_id', text: 'Awas penipuan! Kalau disuruh transfer biaya admin duluan sudah pasti hoaks.' },
      { user: '@cekfakta_edu', text: 'Info resmi bantuan pendidikan hanya di situs resmi pemerintah (.go.id).' }
    ],
    detectiveTip: 'Beasiswa atau bantuan resmi tidak pernah meminta transfer biaya administrasi di awal maupun memakai tautan pemendek anonim.',
    verdict: 'HOAKS',
    explanation: 'Postingan ini adalah HOAKS penipuan berkedok beasiswa. Ciri utamanya: akun tiruan tanpa verifikasi, tenggat waktu panik, dan pungutan biaya administrasi.'
  }
]
