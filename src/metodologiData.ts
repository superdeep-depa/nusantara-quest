export type MethodCase = {
  id: string
  levelNo: number
  tier: 1 | 2 | 3 | 4
  paperTitle: string
  domain: string
  abstractSnippet: string
  designFlaw: string
  methodOptions: {
    id: string
    label: string
    desc: string
    isCorrect: boolean
  }[]
  inferenceOptions: {
    id: string
    text: string
    isCorrect: boolean
  }[]
  academicNote: string
}

export type MetodologiLevel = {
  level: number
  title: string
  lives: number
  seconds: number
}

const BASE_METHODS: Omit<MethodCase, 'id' | 'levelNo' | 'tier'>[] = [
  {
    paperTitle: 'Hubungan Durasi Tidur Malam dengan Retensi Hafalan Kosakata Akademik',
    domain: 'Psikologi Kognitif · Studi Kuasi-Eksperimen',
    abstractSnippet: 'Dua kelompok mahasiswa (n=40 per kelompok) mempelajari daftar istilah ilmiah yang sama. Kelompok A tidur 7,5 jam sebelum tes recall, sedangkan Kelompok B hanya tidur 4,5 jam. Namun Kelompok A juga mendapat sesi ulasan ringkasan 20 menit sebelum tidur.',
    designFlaw: 'Terdapat variabel perancu (confounding variable): sesi ulasan tambahan pada Kelompok A ikut memengaruhi hasil tes selain durasi tidur.',
    methodOptions: [
      { id: 'm1', label: 'Variabel Perancu (Confounding)', desc: 'Perlakuan tambahan (ulasan 20 menit) tidak terkontrol sama di kedua kelompok.', isCorrect: true },
      { id: 'm2', label: 'Kesalahan Satuan Waktu', desc: 'Satuan jam pada durasi tidur sudah konsisten.', isCorrect: false },
      { id: 'm3', label: 'Tidak Ada Kelompok Pembanding', desc: 'Penelitian memiliki dua kelompok mahasiswa.', isCorrect: false }
    ],
    inferenceOptions: [
      { id: 'i1', text: 'Perbedaan skor tidak dapat dikaitkan murni pada durasi tidur saja karena terdapat sesi ulasan tambahan yang tidak dikontrol.', isCorrect: true },
      { id: 'i2', text: 'Membuktikan secara mutlak bahwa jam tidur adalah satu-satunya faktor penentu di seluruh populasi.', isCorrect: false },
      { id: 'i3', text: 'Membuktikan bahwa mahasiswa dengan durasi tidur 7,5 jam tidak perlu belajar sama sekali.', isCorrect: false }
    ],
    academicNote: 'Validitas internal mensyaratkan variabel selain variabel bebas dikendalikan agar efek tidak tercampur.'
  },
  {
    paperTitle: 'Efektivitas Modul Pembelajaran Adaptif terhadap Pemahaman Statistik Terapan',
    domain: 'Pendidikan Tinggi · Uji Kelompok Kontrol',
    abstractSnippet: 'Sebuah studi membandingkan kelas eksperimen memakai modul interaktif dengan kelas kontrol memakai modul cetak selama 6 minggu, menggunakan pre-test dan post-test yang setara.',
    designFlaw: 'Perlu memperhatikan kemungkinan bias seleksi awal jika skor pre-test kedua kelas berbeda signifikan.',
    methodOptions: [
      { id: 'm1', label: 'Baseline & Bias Seleksi', desc: 'Kesetaraan kemampuan awal (pre-test) dan komposisi sampel perlu diperiksa sebelum menyimpulkan selisih post-test.', isCorrect: true },
      { id: 'm2', label: 'Ketiadaan Instrumen Tes', desc: 'Instrumen pre-test dan post-test sudah disebutkan.', isCorrect: false },
      { id: 'm3', label: 'Durasi Nol Minggu', desc: 'Studi berlangsung selama 6 minggu.', isCorrect: false }
    ],
    inferenceOptions: [
      { id: 'i1', text: 'Gain skor (peningkatan dari pre-test ke post-test) yang dikontrol baseline lebih informatif daripada membandingkan post-test mentah saja.', isCorrect: true },
      { id: 'i2', text: 'Post-test saja selalu cukup meski baseline awal kedua kelompok jauh berbeda.', isCorrect: false },
      { id: 'i3', text: 'Modul cetak tidak pernah memberikan hasil belajar apa pun.', isCorrect: false }
    ],
    academicNote: 'Membandingkan perubahan (gain) dari baseline membantu menilai dampak perlakuan secara lebih adil.'
  },
  {
    paperTitle: 'Survei Persepsi Keamanan Transaksi Digital Pelaku UMKM',
    domain: 'Sistem Informasi · Survei Kuesioner',
    abstractSnippet: 'Kuesioner disebarkan secara daring melalui komunitas penjual daring aktif selama 3 hari dan memperoleh 110 respons. Penulis menyimpulkan seluruh pedagang pasar tradisional menolak sistem pembayaran non-tunai.',
    designFlaw: 'Bias seleksi sampel (sampling bias): responden hanya berasal dari pengguna daring aktif, bukan pedagang pasar tradisional secara representatif.',
    methodOptions: [
      { id: 'm1', label: 'Bias Seleksi Sampel (Non-Representatif)', desc: 'Kerangka sampel tidak mencerminkan populasi target yang diklaim pada kesimpulan.', isCorrect: true },
      { id: 'm2', label: 'Kesalahan Penjumlahan Angka', desc: 'Jumlah 110 respons bukan masalah utama dibanding cakupan populasi.', isCorrect: false },
      { id: 'm3', label: 'Redundansi Pertanyaan', desc: 'Isu utamanya terletak pada kesesuaian populasi target.', isCorrect: false }
    ],
    inferenceOptions: [
      { id: 'i1', text: 'Temuan hanya menggambarkan persepsi responden komunitas daring tersebut, bukan seluruh pedagang pasar tradisional.', isCorrect: true },
      { id: 'i2', text: 'Generalisasi ke seluruh pedagang pasar tradisional sudah valid karena jumlahnya di atas 100 orang.', isCorrect: false },
      { id: 'i3', text: 'Pedagang pasar tradisional pasti tidak memiliki telepon genggam.', isCorrect: false }
    ],
    academicNote: 'Validitas eksternal bergantung pada kesesuaian sampel dengan populasi yang ingin digeneralisasi.'
  },
  {
    paperTitle: 'Korelasi Kepadatan Kanopi Hutan dan Suhu Permukaan Mikro',
    domain: 'Ilmu Lingkungan · Studi Observasional',
    abstractSnippet: 'Pengukuran lapangan pada 30 plot menunjukkan koefisien korelasi negatif kuat antara kerapatan kanopi pohon dan suhu udara siang hari (r = -0,78). Penulis menyoroti peran naungan dan transpirasi tajuk.',
    designFlaw: 'Korelasi kuat pada data observasional tidak otomatis membuktikan mekanisme kausal tunggal tanpa kontrol faktor topografi dan angin.',
    methodOptions: [
      { id: 'm1', label: 'Korelasi vs Kausalitas Observasional', desc: 'Hubungan statistik kuat tetap memerlukan kehati-hatian terhadap faktor lingkungan lain yang ikut bervariasi.', isCorrect: true },
      { id: 'm2', label: 'Nilai r Negatif Selalu Salah', desc: 'Tanda negatif menunjukkan arah hubungan berlawanan, bukan kesalahan hitung.', isCorrect: false },
      { id: 'm3', label: 'Suhu Siang Tidak Bisa Diukur', desc: 'Pengukuran suhu permukaan mikro adalah variabel kuantitatif yang valid.', isCorrect: false }
    ],
    inferenceOptions: [
      { id: 'i1', text: 'Terdapat asosiasi kuat antara kanopi lebih rapat dan suhu lebih rendah, namun faktor mikro-iklim lain perlu tetap diperhitungkan.', isCorrect: true },
      { id: 'i2', text: 'Koefisien korelasi berarti kanopi menghapus seluruh variasi cuaca regional.', isCorrect: false },
      { id: 'i3', text: 'Plot dengan kanopi rapat selalu bersuhu lebih panas.', isCorrect: false }
    ],
    academicNote: 'Dalam riset observasional, interpretasi yang proporsional membedakan asosiasi terukur dari klaim kausal absolut.'
  }
]

export const METODOLOGI_CASES: MethodCase[] = Array.from({ length: 20 }, (_, idx) => {
  const b = BASE_METHODS[idx % BASE_METHODS.length]
  const lv = idx + 1
  const tier: 1 | 2 | 3 | 4 = lv <= 5 ? 1 : lv <= 10 ? 2 : lv <= 15 ? 3 : 4
  return {
    ...b,
    id: `mt${String(lv).padStart(2, '0')}`,
    levelNo: lv,
    tier,
    paperTitle: `${b.paperTitle} · Telaah #${lv}`,
  }
})

export const METODOLOGI_LEVELS: MetodologiLevel[] = METODOLOGI_CASES.map((c, idx) => ({
  level: c.levelNo,
  title: c.paperTitle,
  lives: c.levelNo >= 18 ? 2 : 3,
  seconds: c.levelNo <= 2 ? 0 : Math.max(60, 120 - idx * 3),
}))
