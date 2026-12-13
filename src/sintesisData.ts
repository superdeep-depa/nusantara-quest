export type SynthesisCase = {
  id: string
  levelNo: number
  tier: 1 | 2 | 3 | 4
  topicTitle: string
  sourceA: { label: string; excerpt: string }
  sourceB: { label: string; excerpt: string }
  relationOptions: {
    id: string
    text: string
    isCorrect: boolean
  }[]
  synthesisOptions: {
    id: string
    text: string
    isCorrect: boolean
  }[]
  synthesisNote: string
}

export type SintesisLevel = {
  level: number
  title: string
  lives: number
  seconds: number
}

const BASE_SYNTHESIS: Omit<SynthesisCase, 'id' | 'levelNo' | 'tier'>[] = [
  {
    topicTitle: 'Open Access vs Langganan Jurnal Ilmiah',
    sourceA: {
      label: 'Sumber A (Kebijakan Akses Terbuka)',
      excerpt: 'Publikasi akses terbuka memperluas jangkauan pembaca lintas institusi dan mempercepat sitasi awal artikel riset.'
    },
    sourceB: {
      label: 'Sumber B (Keberlanjutan Penerbitan)',
      excerpt: 'Biaya pemrosesan artikel (APC) dapat menjadi kendala bagi peneliti dengan dana hibah terbatas bila tanpa skema pembebasan.'
    },
    relationOptions: [
      { id: 'r1', text: 'Kedua sumber menyoroti dimensi berbeda dari isu yang sama: manfaat keterbukaan akses vs hambatan biaya publikasi.', isCorrect: true },
      { id: 'r2', text: 'Kedua sumber menyatakan bahwa publikasi ilmiah tidak memiliki biaya sama sekali.', isCorrect: false },
      { id: 'r3', text: 'Sumber A dan Sumber B membahas resep masakan tradisional.', isCorrect: false }
    ],
    synthesisOptions: [
      { id: 's1', text: 'Akses terbuka perlu didukung model pendanaan atau keringanan biaya yang adil agar pemerataan riset tidak terhambat kendala dana.', isCorrect: true },
      { id: 's2', text: 'Jurnal akses terbuka harus dihapuskan seluruhnya karena ada biaya pemrosesan.', isCorrect: false },
      { id: 's3', text: 'Hambatan biaya publikasi tidak perlu diperhatikan sama sekali.', isCorrect: false }
    ],
    synthesisNote: 'Sintesis akademik memadukan manfaat dan tantangan dua sumber menjadi rumusan kebijakan yang seimbang.'
  },
  {
    topicTitle: 'Kearifan Lokal & Mitigasi Bencana Pesisir',
    sourceA: {
      label: 'Sumber A (Pengetahuan Ekologis Lokal)',
      excerpt: 'Aturan adat menjaga sabuk bakau dan zona penyangga pesisir membantu meredam energi gelombang serta menahan abrasi.'
    },
    sourceB: {
      label: 'Sumber B (Pemodelan Hidrodinamika)',
      excerpt: 'Pemodelan fisik menunjukkan vegetasi pesisir paling efektif bekerja bila dipadukan dengan tata ruang dan sistem peringatan dini.'
    },
    relationOptions: [
      { id: 'r1', text: 'Sumber B memperluas dan melengkapi Sumber A dengan menekankan integrasi tata ruang serta sistem peringatan dini.', isCorrect: true },
      { id: 'r2', text: 'Sumber B membuktikan bahwa vegetasi pesisir selalu memperparah abrasi.', isCorrect: false },
      { id: 'r3', text: 'Sumber A menolak adanya perlindungan wilayah pesisir.', isCorrect: false }
    ],
    synthesisOptions: [
      { id: 's1', text: 'Pelestarian vegetasi berbasis kearifan lokal akan lebih tangguh jika diintegrasikan dengan tata ruang pesisir dan peringatan dini.', isCorrect: true },
      { id: 's2', text: 'Sistem peringatan dini menggantikan seluruh kebutuhan menjaga ekosistem pesisir.', isCorrect: false },
      { id: 's3', text: 'Pengetahuan lokal tidak pernah relevan bagi mitigasi bencana modern.', isCorrect: false }
    ],
    synthesisNote: 'Menghubungkan pengetahuan lokal dengan kajian teknis menghasilkan sintesis mitigasi yang komprehensif.'
  },
  {
    topicTitle: 'Otomatisasi Layanan Publik & Kesenjangan Akses',
    sourceA: {
      label: 'Sumber A (Efisiensi Layanan Digital)',
      excerpt: 'Layanan daring memangkas waktu antrean administrasi dan mempermudah pelacakan status dokumen secara transparan.'
    },
    sourceB: {
      label: 'Sumber B (Inklusi Kelompok Rentan)',
      excerpt: 'Warga lansia atau wilayah dengan konektivitas terbatas masih membutuhkan jalur pendampingan tatap muka agar tidak tertinggal.'
    },
    relationOptions: [
      { id: 'r1', text: 'Sumber A menekankan efisiensi proses digital, sedangkan Sumber B menyoroti risiko eksklusi bagi kelompok dengan akses terbatas.', isCorrect: true },
      { id: 'r2', text: 'Kedua sumber mengklaim seluruh warga sudah memiliki akses internet berkecepatan tinggi.', isCorrect: false },
      { id: 'r3', text: 'Layanan digital selalu menambah antrean fisik berlipat ganda.', isCorrect: false }
    ],
    synthesisOptions: [
      { id: 's1', text: 'Digitalisasi layanan publik sebaiknya berjalan berdampingan dengan kanal bantuan tatap muka yang inklusif.', isCorrect: true },
      { id: 's2', text: 'Layanan tatap muka harus ditutup total tanpa masa transisi maupun pendampingan.', isCorrect: false },
      { id: 's3', text: 'Efisiensi layanan tidak memiliki kaitan dengan kemudahan akses warga.', isCorrect: false }
    ],
    synthesisNote: 'Sintesis yang matang mempertimbangkan efisiensi sistem sekaligus keadilan akses bagi semua kelompok.'
  }
]

export const SINTESIS_CASES: SynthesisCase[] = Array.from({ length: 20 }, (_, idx) => {
  const b = BASE_SYNTHESIS[idx % BASE_SYNTHESIS.length]
  const lv = idx + 1
  const tier: 1 | 2 | 3 | 4 = lv <= 5 ? 1 : lv <= 10 ? 2 : lv <= 15 ? 3 : 4
  return {
    ...b,
    id: `sn${String(lv).padStart(2, '0')}`,
    levelNo: lv,
    tier,
    topicTitle: `${b.topicTitle} · Sintesis #${lv}`,
  }
})

export const SINTESIS_LEVELS: SintesisLevel[] = SINTESIS_CASES.map((c, idx) => ({
  level: c.levelNo,
  title: c.topicTitle,
  lives: c.levelNo >= 18 ? 2 : 3,
  seconds: c.levelNo <= 2 ? 0 : Math.max(60, 120 - idx * 3),
}))
