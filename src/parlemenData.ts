export type ArgCard = {
  id: string
  stage: 'tesis' | 'bukti' | 'sanggahan'
  label: string
  text: string
  score: number
  isStrong: boolean
  reason: string
}

export type ParlemenDebate = {
  id: string
  levelNo: number
  tier: 1 | 2 | 3 | 4
  venue: string
  region: string
  motion: string
  opponentName: string
  opponentRole: string
  opponentAccent: string
  opponentClaim: string
  opponentFlaw: string
  cards: ArgCard[]
  juryVerdict: string
}

export type ParlemenLevel = {
  level: number
  title: string
  venue: string
  lives: number
  seconds: number
}

export const PARLEMEN_DEBATES: ParlemenDebate[] = [
  {
    id: 'p01', levelNo: 1, tier: 1,
    venue: 'Balai Musyawarah Bandung', region: 'Jawa Barat',
    motion: 'Penggunaan AI Generatif untuk Tugas Esai Siswa SMA',
    opponentName: 'Rendra', opponentRole: 'Ketua Tim Oposisi', opponentAccent: '#dc2626',
    opponentClaim: '“AI generatif harus diblokir total di sekolah karena semua siswa pasti langsung menyalin jawaban tanpa berpikir.”',
    opponentFlaw: 'Generalisasi berlebihan: menyamakan seluruh siswa dan mengabaikan pemanfaatan AI sebagai alat bantu riset.',
    cards: [
      { id: 't1', stage: 'tesis', label: 'Tesis Terarah', text: 'AI sebaiknya diatur penggunaannya sebagai asisten brainstorming dengan kewajiban sitasi dan uji lisan.', score: 40, isStrong: true, reason: 'Tesis menawarkan regulasi seimbang daripada larangan total.' },
      { id: 't2', stage: 'tesis', label: 'Tesis Emosional', text: 'Guru yang melarang AI pasti tidak paham teknologi modern sama sekali.', score: 10, isStrong: false, reason: 'Menyerang pribadi guru tanpa menjawab kekhawatiran orisinalitas tugas.' },
      { id: 'b1', stage: 'bukti', label: 'Bukti Pedoman Akademik', text: 'Uji validasi draf dan diskusi lisan di kelas terbukti mampu membedakan pemahaman asli siswa dari salinan mesin.', score: 40, isStrong: true, reason: 'Bukti mekanisme evaluasi langsung menjawab risiko plagiarisme.' },
      { id: 'b2', stage: 'bukti', label: 'Bukti Tidak Relevan', text: 'Banyak aplikasi ponsel saat ini memiliki tampilan warna gelap yang nyaman di mata.', score: 10, isStrong: false, reason: 'Tampilan aplikasi tidak berkaitan dengan integritas tugas esai.' },
      { id: 's1', stage: 'sanggahan', label: 'Sanggahan Logis', text: 'Pemblokiran total di jaringan sekolah tidak efektif karena siswa tetap bisa mengaksesnya di luar sekolah tanpa literasi etika.', score: 40, isStrong: true, reason: 'Membongkar kelemahan praktis dari solusi larangan total.' },
      { id: 's2', stage: 'sanggahan', label: 'Sanggahan Lemah', text: 'Pokoknya semua teknologi baru pasti selalu benar dan tidak perlu diawasi.', score: 5, isStrong: false, reason: 'Klaim mutlak tanpa dasar dan justru bertentangan dengan prinsip etika.' }
    ],
    juryVerdict: 'Dewan Juri menilai rangkaian Tesis regulasi, Bukti evaluasi lisan, dan Sanggahan literasi etika mematahkan larangan total secara sistematis.'
  },
  {
    id: 'p02', levelNo: 2, tier: 1,
    venue: 'Forum Pelajar Yogyakarta', region: 'DI Yogyakarta',
    motion: 'Jam Masuk Sekolah Pukul 06.30 WIB bagi Pelajar SMA',
    opponentName: 'Nadia', opponentRole: 'Pembicara Oposisi', opponentAccent: '#7c3aed',
    opponentClaim: '“Masuk pukul 06.30 melatih kedisiplinan keras; siswa yang mengantuk hanya kurang berusaha.”',
    opponentFlaw: 'Mengabaikan ritme biologis tidur remaja dan kondisi transportasi pagi hari.',
    cards: [
      { id: 't1', stage: 'tesis', label: 'Tesis Kesehatan Belajar', text: 'Penyesuaian jam masuk ke pukul 07.15–07.30 lebih mendukung kesiapan kognitif dan konsentrasi siswa SMA.', score: 40, isStrong: true, reason: 'Fokus langsung pada efektivitas belajar dan kesehatan siswa.' },
      { id: 't2', stage: 'tesis', label: 'Tesis Asal Beda', text: 'Sekolah sebaiknya dimulai tengah malam supaya jalanan sepi.', score: 5, isStrong: false, reason: 'Tidak realistis dan merusak jam istirahat.' },
      { id: 'b1', stage: 'bukti', label: 'Bukti Ritme Tidur Remaja', text: 'Riset kesehatan tidur menunjukkan remaja mengalami pergeseran ritme sirkadian sehingga kurang tidur menurunkan daya ingat.', score: 40, isStrong: true, reason: 'Data ilmiah mendukung hubungan jam tidur dengan performa akademik.' },
      { id: 'b2', stage: 'bukti', label: 'Bukti Kabar Angin', text: 'Katanya teman sebelah rumahku suka bangun siang saat hari Minggu.', score: 10, isStrong: false, reason: 'Anekdot pribadi tidak cukup menjadi dasar kebijakan pendidikan.' },
      { id: 's1', stage: 'sanggahan', label: 'Sanggahan Kedisiplinan', text: 'Disiplin diukur dari ketepatan waktu dan tanggung jawab menyelesaikan tugas, bukan memaksakan jam yang mengorbankan kesehatan.', score: 40, isStrong: true, reason: 'Mendefinisikan ulang konsep disiplin secara proporsional.' },
      { id: 's2', stage: 'sanggahan', label: 'Sanggahan Kabur', text: 'Semua jadwal di dunia ini memang sulit diubah sejak dulu.', score: 10, isStrong: false, reason: 'Menyerah pada keadaan tanpa argumen.' }
    ],
    juryVerdict: 'Argumen berbasis kesehatan sirkadian remaja dan definisi disiplin yang tepat membuat posisi kamu unggul di hadapan juri.'
  },
  {
    id: 'p03', levelNo: 3, tier: 1,
    venue: 'Balai Pemuda Surabaya', region: 'Jawa Timur',
    motion: 'Pembatasan Kemasan Plastik Sekali Pakai di Kantin Sekolah',
    opponentName: 'Dimas', opponentRole: 'Perwakilan Koperasi', opponentAccent: '#ea580c',
    opponentClaim: '“Mengurangi plastik sekali pakai akan membuat kantin langsung bangkrut karena siswa malas membawa wadah sendiri.”',
    opponentFlaw: 'Prediksi ekstrem tanpa mempertimbangkan masa transisi dan sistem pinjam wadah.',
    cards: [
      { id: 't1', stage: 'tesis', label: 'Tesis Bertahap', text: 'Pengurangan plastik kantin dapat berhasil lewat masa transisi, diskon wadah pribadi, dan sistem guna ulang.', score: 40, isStrong: true, reason: 'Solusi bertahap menjaga omzet kantin sekaligus menekan sampah.' },
      { id: 't2', stage: 'tesis', label: 'Tesis Ekstrem', text: 'Semua penjual makanan yang memakai bungkus harus langsung ditutup.', score: 10, isStrong: false, reason: 'Solusi destruktif yang merugikan pelaku usaha kantin.' },
      { id: 'b1', stage: 'bukti', label: 'Bukti Insentif Wadah', text: 'Sekolah yang memberi potongan harga Rp1.000 bagi pembeli berbotol/wadah sendiri mencatat penurunan sampah hingga 60%.', score: 40, isStrong: true, reason: 'Bukti insentif perilaku menunjukkan pembeli tetap berbelanja.' },
      { id: 'b2', stage: 'bukti', label: 'Bukti Tidak Nyambung', text: 'Warna dinding kantin sekolah baru saja dicat hijau muda.', score: 5, isStrong: false, reason: 'Tidak berhubungan dengan pengelolaan sampah plastik.' },
      { id: 's1', stage: 'sanggahan', label: 'Sanggahan Ekonomi Kantin', text: 'Penjual justru menghemat biaya belanja plastik harian bila sistem wadah guna ulang diterapkan bertahap.', score: 40, isStrong: true, reason: 'Menjawab langsung kekhawatiran kerugian finansial kantin.' },
      { id: 's2', stage: 'sanggahan', label: 'Sanggahan Emosi', text: 'Kalau kantin rugi itu bukan urusan siswa sama sekali.', score: 5, isStrong: false, reason: 'Mengabaikan ekosistem sekolah yang saling bergantung.' }
    ],
    juryVerdict: 'Juri mengapresiasi analisis insentif ekonomi yang menjaga keberlanjutan kantin sekaligus mengurangi sampah.'
  }
]

const EXTRA_MOTIONS: {
  venue: string; region: string; motion: string; opp: string; role: string; accent: string;
  claim: string; flaw: string; tesisOk: string; buktiOk: string; sanggahOk: string; verdict: string
}[] = [
  {
    venue: 'Gedung Sate Forum Bandung', region: 'Jawa Barat',
    motion: 'Kewajiban Ekstrakurikuler Literasi Digital di Tingkat SMA',
    opp: 'Farah', role: 'Oposisi Utama', accent: '#0284c7',
    claim: '“Siswa SMA sudah lahir di era internet, jadi literasi digital tidak perlu diajarkan lagi di sekolah.”',
    flaw: 'Mengira kemampuan teknis memakai gawai otomatis sama dengan kemampuan verifikasi informasi.',
    tesisOk: 'Literasi digital perlu diintegrasikan agar siswa mahir mengecek kredibilitas sumber dan jejak digital.',
    buktiOk: 'Survei literasi remaja menunjukkan banyak pengguna aktif media sosial masih keliru membedakan berita terverifikasi dan hoaks.',
    sanggahOk: 'Terbiasa memakai media sosial berbeda dengan terlatih melakukan audit fakta dan etika ruang siber.',
    verdict: 'Pembedaan tajam antara keterampilan teknis gawai dan literasi kritis memenangkan sidang.'
  },
  {
    venue: 'Balai Kota Makassar', region: 'Sulawesi Selatan',
    motion: 'Transportasi Umum Gratis bagi Pelajar Berseragam',
    opp: 'Arif', role: 'Panelis Ekonomi', accent: '#0f766e',
    claim: '“Menggratiskan bus kota untuk pelajar hanya memboroskan anggaran tanpa manfaat bagi lalu lintas kota.”',
    flaw: 'Mengabaikan pengurangan kemacetan jam berangkat sekolah dan efisiensi biaya keluarga.',
    tesisOk: 'Subsidi angkutan pelajar menekan kepadatan kendaraan pribadi di jam sibuk sekaligus meningkatkan keselamatan.',
    buktiOk: 'Data dinas perhubungan kota menunjukkan 35% kepadatan pagi berasal dari antar-jemput kendaraan pribadi ke sekolah.',
    sanggahOk: 'Penghematan biaya kemacetan dan emisi kota jauh melampaui biaya subsidi operasional bus pelajar.',
    verdict: 'Data kemacetan jam sibuk berhasil mematahkan klaim pemborosan anggaran.'
  },
  {
    venue: 'Aula Universitas Medan', region: 'Sumatra Utara',
    motion: 'Pelestarian Bahasa Daerah melalui Konten Kreatif Remaja',
    opp: 'Tigor', role: 'Pembicara Oposisi', accent: '#b45309',
    claim: '“Bahasa daerah sudah kuno dan hanya menghambat pelajar menguasai bahasa internasional.”',
    flaw: 'Mempertentangkan bahasa daerah dan bahasa asing secara keliru (false dichotomy).',
    tesisOk: 'Penguasaan bahasa daerah dan bahasa internasional dapat berjalan beriringan untuk memperkuat identitas sekaligus daya saing.',
    buktiOk: 'Studi linguistik membuktikan kemampuan multibahasa justru meningkatkan fleksibilitas kognitif dan kreativitas komunikasi.',
    sanggahOk: 'Mempelajari bahasa daerah lewat siniar atau video pendek tidak mengurangi jam belajar bahasa asing.',
    verdict: 'Juri sepakat bahwa penguasaan bahasa daerah dan bahasa global saling melengkapi.'
  },
  {
    venue: 'Taman Budaya Denpasar', region: 'Bali',
    motion: 'Pembatasan Wisatawan pada Zona Sakral dan Konservasi',
    opp: 'Komang', role: 'Perwakilan Pelaku Jasa', accent: '#be185d',
    claim: '“Membatasi jumlah kunjungan harian pasti mematikan seluruh pendapatan pariwisata daerah.”',
    flaw: 'Mengabaikan pariwisata berkualitas yang menjaga kelestarian destinasi jangka panjang.',
    tesisOk: 'Kuota kunjungan berbasis daya dukung lingkungan menjaga kelestarian situs sekaligus mempertahankan nilai ekonomi wisata.',
    buktiOk: 'Destinasi yang mengalami kerusakan akibat kelebihan kapasitas justru kehilangan wisatawan dalam beberapa tahun berikutnya.',
    sanggahOk: 'Pengaturan kuota dan reservasi digital meratakan kunjungan tanpa menutup peluang usaha warga lokal.',
    verdict: 'Konsep daya dukung lingkungan menjawab kekhawatiran ekonomi secara berkelanjutan.'
  },
  {
    venue: 'Balai Sidang Samarinda', region: 'Kalimantan Timur',
    motion: 'Kewajiban Audit Jejak Karbon untuk Acara Festival Sekolah',
    opp: 'Sinta', role: 'Ketua Panitia Pensi', accent: '#4f46e5',
    claim: '“Menghitung jejak karbon acara sekolah terlalu rumit dan hanya menghambat kreativitas siswa.”',
    flaw: 'Menganggap perencanaan ramah lingkungan bertentangan dengan kreativitas acara.',
    tesisOk: 'Audit sederhana konsumsi listrik dan sampah acara melatih kepedulian iklim tanpa membatasi konsep seni siswa.',
    buktiOk: 'Penggunaan daftar periksa energi dan pemilahan sampah terbukti memangkas biaya logistik panggung hingga 20%.',
    sanggahOk: 'Justru banyak konsep festival kreatif lahir dari pemanfaatan dekorasi daur ulang dan tata cahaya hemat daya.',
    verdict: 'Bukti efisiensi logistik dan kreativitas daur ulang meyakinkan dewan juri.'
  },
  {
    venue: 'Gedung Juang Pontianak', region: 'Kalimantan Barat',
    motion: 'Penilaian Portofolio Proyek Nyata sebagai Pendamping Ujian Tulis',
    opp: 'Hendra', role: 'Panelis Evaluasi', accent: '#0369a1',
    claim: '“Penilaian proyek tidak objektif karena hanya ujian pilihan ganda yang bisa mengukur kemampuan siswa secara adil.”',
    flaw: 'Menyamakan objektivitas dengan satu bentuk tes tunggal dan mengabaikan rubrik terstandar.',
    tesisOk: 'Kombinasi ujian tulis dan portofolio proyek berubrik jelas mengukur pemahaman konsep sekaligus penerapan nyata.',
    buktiOk: 'Rubrik penilaian dengan indikator terukur dan presentasi terbuka menjaga konsistensi skor antarpenguji.',
    sanggahOk: 'Ujian pilihan ganda saja tidak mampu menilai kemampuan kolaborasi, riset lapangan, dan pemecahan masalah kompleks.',
    verdict: 'Penjelasan rubrik terstandar menjawab keraguan soal objektivitas proyek.'
  },
  {
    venue: 'Balai Musyawarah Ambon', region: 'Maluku',
    motion: 'Pengembangan Bank Sampah Terintegrasi di Setiap RW',
    opp: 'Melky', role: 'Oposisi Komunitas', accent: '#15803d',
    claim: '“Warga tidak akan mau memilah sampah dari rumah jika tidak ada sanksi denda berat.”',
    flaw: 'Mengabaikan peran insentif tabungan sampah dan kemudahan penjemputan terjadwal.',
    tesisOk: 'Integrasi bank sampah dengan insentif tabungan dan jadwal angkut terpilah lebih efektif mendorong partisipasi warga.',
    buktiOk: 'Kelurahan dengan sistem penimbangan rutin dan insentif sembako/saldo mencatat kenaikan pemilahan rumah tangga dua kali lipat.',
    sanggahOk: 'Denda tanpa infrastruktur pengangkutan terpilah justru memicu pembuangan sampah sembarangan.',
    verdict: 'Analisis insentif dan kesiapan infrastruktur mematahkan pendekatan sanksi semata.'
  },
  {
    venue: 'Aula Pemuda Jayapura', region: 'Papua',
    motion: 'Perluasan Akses Perpustakaan Digital Luring (Offline) di Wilayah Terpencil',
    opp: 'Yohana', role: 'Oposisi Teknis', accent: '#6d28d9',
    claim: '“Selama jaringan internet belum merata ke seluruh kampung, buku digital tidak mungkin dipakai belajar.”',
    flaw: 'Mengira konten digital hanya dapat diakses lewat internet langsung (daring).',
    tesisOk: 'Server lokal perpustakaan digital luring memungkinkan siswa mengakses ribuan buku dan video belajar tanpa kuota internet.',
    buktiOk: 'Perangkat server mini bertenaga surya di sekolah terpencil mampu melayani puluhan gawai siswa lewat Wi-Fi lokal.',
    sanggahOk: 'Teknologi luring menjembatani kesenjangan literasi sembari menunggu perluasan jaringan serat optik.',
    verdict: 'Solusi server lokal luring terbukti praktis dan langsung menjawab kendala jaringan.'
  }
]

for (let lv = 4; lv <= 20; lv++) {
  const m = EXTRA_MOTIONS[(lv - 4) % EXTRA_MOTIONS.length]
  const tier: 1 | 2 | 3 | 4 = lv <= 5 ? 1 : lv <= 10 ? 2 : lv <= 15 ? 3 : 4
  PARLEMEN_DEBATES.push({
    id: `p${String(lv).padStart(2, '0')}`,
    levelNo: lv,
    tier,
    venue: `${m.venue} (Sesi ${lv})`,
    region: m.region,
    motion: m.motion,
    opponentName: m.opp,
    opponentRole: m.role,
    opponentAccent: m.accent,
    opponentClaim: m.claim,
    opponentFlaw: m.flaw,
    cards: [
      { id: `t1-${lv}`, stage: 'tesis', label: 'Tesis Konstruktif', text: m.tesisOk, score: 40, isStrong: true, reason: 'Tesis langsung menjawab inti mosi secara terukur.' },
      { id: `t2-${lv}`, stage: 'tesis', label: 'Tesis Menyimpang', text: 'Sebaiknya topik ini tidak usah dibahas karena semua orang punya pendapat berbeda.', score: 10, isStrong: false, reason: 'Menghindari substansi perdebatan.' },
      { id: `b1-${lv}`, stage: 'bukti', label: 'Bukti & Data Relevan', text: m.buktiOk, score: 40, isStrong: true, reason: 'Bukti empiris memperkuat posisi argumen.' },
      { id: `b2-${lv}`, stage: 'bukti', label: 'Bukti Generalisasi', text: 'Semua teman di grup chat juga setuju tanpa perlu membaca datanya.', score: 10, isStrong: false, reason: 'Ikut-ikutan opini tanpa data bukan bukti valid.' },
      { id: `s1-${lv}`, stage: 'sanggahan', label: 'Sanggahan Tepat Sasaran', text: m.sanggahOk, score: 40, isStrong: true, reason: 'Membongkar asumsi keliru lawan secara logis.' },
      { id: `s2-${lv}`, stage: 'sanggahan', label: 'Sanggahan Serang Pribadi', text: 'Lawan bicara pasti kurang pengalaman sehingga pendapatnya tidak layak didengar.', score: 5, isStrong: false, reason: 'Sesat pikir Ad Hominem mengurangi poin juri.' }
    ],
    juryVerdict: m.verdict
  })
}

export const PARLEMEN_LEVELS: ParlemenLevel[] = PARLEMEN_DEBATES.map((d, idx) => ({
  level: d.levelNo,
  title: d.motion,
  venue: d.venue,
  lives: d.levelNo >= 17 ? 2 : 3,
  seconds: d.levelNo <= 2 ? 0 : Math.max(60, 120 - idx * 3),
}))
