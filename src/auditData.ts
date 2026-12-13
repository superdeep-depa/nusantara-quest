export type ChartBar = {
  id: string
  label: string
  value: number
  displayValue: string
  isFlawed?: boolean
}

export type AuditCase = {
  id: string
  levelNo: number
  tier: 1 | 2 | 3 | 4
  reportTitle: string
  sourceNote: string
  headlineClaim: string
  yAxisStart: number
  yAxisMax: number
  axisFlawed: boolean
  flawTargetId: 'axis' | 'sample' | 'bar_mismatch'
  flawTargets: {
    id: 'axis' | 'sample' | 'bar_mismatch'
    label: string
    detail: string
  }[]
  bars: ChartBar[]
  conclusionOptions: {
    id: string
    text: string
    isCorrect: boolean
  }[]
  auditVerdict: string
}

export type AuditLevel = {
  level: number
  title: string
  lives: number
  seconds: number
}

const BASE_AUDITS: Omit<AuditCase, 'id' | 'levelNo' | 'tier'>[] = [
  {
    reportTitle: 'Laporan Minat Baca Perpustakaan Kota',
    sourceNote: 'Catatan: Sumbu vertikal grafik dimulai dari angka 90%, bukan 0%.',
    headlineClaim: '“Pengunjung perpustakaan melonjak 4 kali lipat dalam 3 bulan terakhir!”',
    yAxisStart: 90,
    yAxisMax: 100,
    axisFlawed: true,
    flawTargetId: 'axis',
    flawTargets: [
      { id: 'axis', label: 'Sumbu Vertikal Terpotong (Mulai 90%)', detail: 'Memulai sumbu Y dari 90% membuat kenaikan 3% (92% ke 95%) tampak seperti melonjak empat kali lipat.' },
      { id: 'sample', label: 'Ukuran Sampel Survei', detail: 'Data berasal dari pencatatan pengunjung seluruh cabang.' },
      { id: 'bar_mismatch', label: 'Label Bulan Grafik', detail: 'Urutan bulan Januari–Maret sudah kronologis.' }
    ],
    bars: [
      { id: 'b1', label: 'Januari', value: 92, displayValue: '92%' },
      { id: 'b2', label: 'Februari', value: 93, displayValue: '93%' },
      { id: 'b3', label: 'Maret', value: 95, displayValue: '95%' }
    ],
    conclusionOptions: [
      { id: 'c1', text: 'Kenaikan sebenarnya stabil sebesar 3 poin persen (dari 92% menjadi 95%), bukan melonjak empat kali lipat.', isCorrect: true },
      { id: 'c2', text: 'Jumlah pengunjung pada bulan Maret benar-benar empat kali lipat dibanding Januari.', isCorrect: false },
      { id: 'c3', text: 'Pengunjung perpustakaan turun drastis hingga mendekati nol persen.', isCorrect: false }
    ],
    auditVerdict: 'Sumbu grafik yang dipotong (truncated axis) sering dipakai untuk membesar-besarkan selisih kecil secara visual.'
  },
  {
    reportTitle: 'Survei Kebiasaan Sarapan Siswa SMA',
    sourceNote: 'Catatan: Survei hanya mewawancarai 5 siswa dari total 900 siswa di sekolah.',
    headlineClaim: '“100% siswa SMA di sekolah ini menolak sarapan sebelum berangkat!”',
    yAxisStart: 0,
    yAxisMax: 100,
    axisFlawed: false,
    flawTargetId: 'sample',
    flawTargets: [
      { id: 'sample', label: 'Sampel Terlalu Kecil (5 dari 900 Siswa)', detail: 'Hanya 5 responden (0,5% populasi) tidak dapat mewakili seluruh 900 siswa sekolah.' },
      { id: 'axis', label: 'Skala Sumbu Grafik', detail: 'Sumbu Y sudah dimulai dari 0% hingga 100% secara proporsional.' },
      { id: 'bar_mismatch', label: 'Warna Batang Grafik', detail: 'Warna batang hanya pembeda kategori.' }
    ],
    bars: [
      { id: 'b1', label: 'Tidak Sarapan (5 resp.)', value: 100, displayValue: '5 / 5' },
      { id: 'b2', label: 'Sarapan (0 resp.)', value: 0, displayValue: '0 / 5' }
    ],
    conclusionOptions: [
      { id: 'c1', text: 'Hasil survei belum dapat digeneralisasikan ke seluruh 900 siswa karena ukuran sampel terlalu kecil.', isCorrect: true },
      { id: 'c2', text: 'Seluruh 900 siswa terbukti tidak pernah sarapan pagi.', isCorrect: false },
      { id: 'c3', text: 'Survei membuktikan kantin sekolah tidak menjual makanan pagi.', isCorrect: false }
    ],
    auditVerdict: 'Persentase 100% dari 5 responden tetap berarti hanya 5 orang, bukan seluruh populasi sekolah.'
  },
  {
    reportTitle: 'Infografis Komposisi Sampah Kampus Pelajar',
    sourceNote: 'Catatan: Total persentase tiga kategori pada infografis berjumlah 125%.',
    headlineClaim: '“Infografis distribusi sampah harian sekolah sudah akurat 100%!”',
    yAxisStart: 0,
    yAxisMax: 100,
    axisFlawed: false,
    flawTargetId: 'bar_mismatch',
    flawTargets: [
      { id: 'bar_mismatch', label: 'Total Persentase Melebihi 100% (55% + 40% + 30% = 125%)', detail: 'Komposisi bagian dari satu keseluruhan tidak boleh melebihi 100%.' },
      { id: 'axis', label: 'Judul Infografis', detail: 'Judul sudah menjelaskan topik distribusi sampah.' },
      { id: 'sample', label: 'Tahun Pencatatan', detail: 'Data dicatat pada semester berjalan.' }
    ],
    bars: [
      { id: 'b1', label: 'Organik', value: 55, displayValue: '55%', isFlawed: true },
      { id: 'b2', label: 'Plastik', value: 40, displayValue: '40%', isFlawed: true },
      { id: 'b3', label: 'Kertas', value: 30, displayValue: '30%', isFlawed: true }
    ],
    conclusionOptions: [
      { id: 'c1', text: 'Infografis memiliki kesalahan hitung komposisi karena jumlah seluruh bagian mencapai 125%, bukan 100%.', isCorrect: true },
      { id: 'c2', text: 'Sampah kertas adalah kategori paling besar di sekolah tersebut.', isCorrect: false },
      { id: 'c3', text: 'Tidak ada sampah organik sama sekali di sekolah.', isCorrect: false }
    ],
    auditVerdict: 'Selalu jumlahkan angka persentase pada grafik komposisi untuk memastikan totalnya tepat 100%.'
  },
  {
    reportTitle: 'Laporan Kinerja Energi Surya Sekolah',
    sourceNote: 'Catatan: Sumbu vertikal dimulai dari 80 kWh untuk memperjelas fluktuasi harian.',
    headlineClaim: '“Produksi listrik panel surya hari Rabu anjlok hingga hampir habis!”',
    yAxisStart: 80,
    yAxisMax: 100,
    axisFlawed: true,
    flawTargetId: 'axis',
    flawTargets: [
      { id: 'axis', label: 'Sumbu Vertikal Mulai dari 80 kWh', detail: 'Penurunan dari 92 kWh ke 84 kWh hanya sekitar 8,7%, tetapi terlihat seperti anjlok ke dasar grafik.' },
      { id: 'sample', label: 'Nama Hari Pengukuran', detail: 'Pengukuran dilakukan berturut-turut Senin–Rabu.' },
      { id: 'bar_mismatch', label: 'Satuan Energi kWh', detail: 'Satuan kWh sudah sesuai untuk energi listrik.' }
    ],
    bars: [
      { id: 'b1', label: 'Senin', value: 92, displayValue: '92 kWh' },
      { id: 'b2', label: 'Selasa', value: 90, displayValue: '90 kWh' },
      { id: 'b3', label: 'Rabu', value: 84, displayValue: '84 kWh' }
    ],
    conclusionOptions: [
      { id: 'c1', text: 'Produksi listrik hari Rabu tetap tinggi di angka 84 kWh (turun 8 kWh dari Senin), bukan hampir habis.', isCorrect: true },
      { id: 'c2', text: 'Panel surya mati total pada hari Rabu tanpa menghasilkan daya.', isCorrect: false },
      { id: 'c3', text: 'Produksi listrik hari Rabu lebih tinggi daripada hari Senin.', isCorrect: false }
    ],
    auditVerdict: 'Membaca angka aktual pada batang grafik mencegah salah tafsir akibat skala sumbu yang terpotong.'
  }
]

export const AUDIT_CASES: AuditCase[] = Array.from({ length: 20 }, (_, idx) => {
  const base = BASE_AUDITS[idx % BASE_AUDITS.length]
  const lv = idx + 1
  const tier: 1 | 2 | 3 | 4 = lv <= 5 ? 1 : lv <= 10 ? 2 : lv <= 15 ? 3 : 4
  return {
    ...base,
    id: `ad${String(lv).padStart(2, '0')}`,
    levelNo: lv,
    tier,
    reportTitle: `${base.reportTitle} · Berkas #${lv}`,
  }
})

export const AUDIT_LEVELS: AuditLevel[] = AUDIT_CASES.map((c, idx) => ({
  level: c.levelNo,
  title: c.reportTitle,
  lives: c.levelNo >= 18 ? 2 : 3,
  seconds: c.levelNo <= 2 ? 0 : Math.max(55, 115 - idx * 3),
}))
