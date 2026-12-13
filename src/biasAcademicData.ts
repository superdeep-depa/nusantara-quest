export type BiasAcademicCase = {
  id: string
  levelNo: number
  tier: 1 | 2 | 3 | 4
  heading: string
  passage: string
  biasType: string
  biasOptions: {
    id: string
    label: string
    desc: string
    isCorrect: boolean
  }[]
  fixOptions: {
    id: string
    text: string
    isCorrect: boolean
  }[]
  ethicsNote: string
}

export type BiasAcademicLevel = {
  level: number
  title: string
  lives: number
  seconds: number
}

const BASE_BIAS_CASES: Omit<BiasAcademicCase, 'id' | 'levelNo' | 'tier'>[] = [
  {
    heading: 'Paragraf Tinjauan Pustaka Kebijakan Energi',
    passage: '“Kelompok penentang proyek pembangkit angin itu hanyalah pihak keras kepala yang membenci kemajuan modern dan mengabaikan fakta ilmiah.”',
    biasType: 'Bahasa Sarat Sentimen & Pelabelan (Loaded Language)',
    biasOptions: [
      { id: 'b1', label: 'Loaded Language (Pelabelan Bias)', desc: 'Memakai istilah bermuatan emosi negatif alih-alih mendeskripsikan argumen dan bukti secara netral.', isCorrect: true },
      { id: 'b2', label: 'Kesalahan Penomoran Halaman', desc: 'Masalah utamanya terletak pada nada penilaian yang tidak objektif.', isCorrect: false },
      { id: 'b3', label: 'Terlalu Singkat', desc: 'Panjang kalimat bukan penyebab utama bias retorisnya.', isCorrect: false }
    ],
    fixOptions: [
      { id: 'f1', text: '“Kritik terhadap proyek pembangkit angin umumnya menyoroti dampak kebisingan turbin, tata guna lahan, dan pola angin lokal.”', isCorrect: true },
      { id: 'f2', text: '“Semua orang yang meragukan proyek energi terbarukan pasti anti-sains selamanya.”', isCorrect: false },
      { id: 'f3', text: '“Proyek energi tidak memiliki dampak lingkungan apa pun di kondisi mana pun.”', isCorrect: false }
    ],
    ethicsNote: 'Penulisan akademik menjaga nada netral dan menguraikan keberatan pihak lain secara proporsional.'
  },
  {
    heading: 'Kutipan Data & Atribusi Sumber Riset',
    passage: '“Tingkat retensi belajar berbasis praktik aktif meningkat signifikan pada kelompok uji (Utami & Prasetyo, 2024), sedangkan kajian lanjutan memetakan hambatan implementasi di kelas besar.”',
    biasType: 'Atribusi & Parafrasa Terukur',
    biasOptions: [
      { id: 'b1', label: 'Atribusi Sumber Jelas & Terukur', desc: 'Menyebutkan temuan spesifik dan sumber rujukan dengan batasan konteks yang jelas.', isCorrect: true },
      { id: 'b2', label: 'Plagiarisme Langsung Tanpa Rujukan', desc: 'Sumber rujukan sudah dicantumkan secara eksplisit.', isCorrect: false },
      { id: 'b3', label: 'Klaim Mutlak Tanpa Batasan', desc: 'Teks justru membedakan temuan retensi dan hambatan implementasi.', isCorrect: false }
    ],
    fixOptions: [
      { id: 'f1', text: 'Mempertahankan rujukan spesifik (Utami & Prasetyo, 2024) serta merinci konteks sampel dan metode pengukurannya.', isCorrect: true },
      { id: 'f2', text: 'Menghapus nama penulis rujukan agar terlihat seperti gagasan sendiri.', isCorrect: false },
      { id: 'f3', text: 'Mengubah angka data rujukan tanpa catatan metodologis.', isCorrect: false }
    ],
    ethicsNote: 'Integritas akademik menuntut atribusi yang akurat serta kejujuran terhadap konteks dan batasan sumber.'
  },
  {
    heading: 'Seleksi Rujukan dalam Kajian Literatur',
    passage: 'Seorang penulis hanya mengutip makalah yang mendukung hipotesis awalnya dan mengabaikan studi sebanding yang menunjukkan hasil campuran atau null result.',
    biasType: 'Confirmation / Citation Bias',
    biasOptions: [
      { id: 'b1', label: 'Bias Konfirmasi / Seleksi Sitasi', desc: 'Memilih rujukan secara sepihak demi menguatkan posisi awal dan mengabaikan temuan bertentangan.', isCorrect: true },
      { id: 'b2', label: 'Kesalahan Ejaan Tanda Baca', desc: 'Isu substansialnya adalah ketimpangan pemilihan bukti literatur.', isCorrect: false },
      { id: 'b3', label: 'Penggunaan Istilah Teknis', desc: 'Istilah teknis diperlukan selama dijelaskan secara tepat.', isCorrect: false }
    ],
    fixOptions: [
      { id: 'f1', text: 'Menyertakan studi dengan hasil bervariasi atau null result lalu membahas perbedaan metode atau kondisi sampelnya.', isCorrect: true },
      { id: 'f2', text: 'Menyembunyikan seluruh studi yang tidak sejalan dengan hipotesis awal.', isCorrect: false },
      { id: 'f3', text: 'Menganggap hasil null result tidak pernah layak dibahas.', isCorrect: false }
    ],
    ethicsNote: 'Kajian literatur yang kuat membahas konsensus sekaligus variasi temuan antarstudi secara transparan.'
  }
]

export const BIAS_ACADEMIC_CASES: BiasAcademicCase[] = Array.from({ length: 20 }, (_, idx) => {
  const b = BASE_BIAS_CASES[idx % BASE_BIAS_CASES.length]
  const lv = idx + 1
  const tier: 1 | 2 | 3 | 4 = lv <= 5 ? 1 : lv <= 10 ? 2 : lv <= 15 ? 3 : 4
  return {
    ...b,
    id: `ba${String(lv).padStart(2, '0')}`,
    levelNo: lv,
    tier,
    heading: `${b.heading} · Evaluasi #${lv}`,
  }
})

export const BIAS_ACADEMIC_LEVELS: BiasAcademicLevel[] = BIAS_ACADEMIC_CASES.map((c, idx) => ({
  level: c.levelNo,
  title: c.heading,
  lives: c.levelNo >= 18 ? 2 : 3,
  seconds: c.levelNo <= 2 ? 0 : Math.max(60, 120 - idx * 3),
}))
