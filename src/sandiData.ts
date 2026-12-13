export type CipherMode = 'caesar' | 'atbash' | 'symbol'

export type SandiPuzzle = {
  id: string
  tier: 1 | 2 | 3 | 4 // 1: Mudah, 2: Sedang, 3: Sulit, 4: Jagoan
  region: string
  artifact: string
  clueStory: string
  answer: string // kata kunci huruf kapital (tanpa spasi, 4-8 huruf)
  mode: CipherMode
  shift: number // dipakai jika mode === 'caesar'
  culturalNote: string
}

export type SandiLevel = {
  level: number
  title: string
  rounds: number
  lives: number
  seconds: number // 0 = tanpa batas waktu
  showKey: boolean
  tiers: (1 | 2 | 3 | 4)[]
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

const SYMBOL_MAP: Record<string, string> = {
  A: '△', B: '◇', C: '○', D: '□', E: '☆', F: '◈', G: '◐', H: '❖',
  I: '✦', J: '⬟', K: '✺', L: '◩', M: '⬠', N: '❋', O: '◎', P: '⬢',
  Q: '⟐', R: '✧', S: '✿', T: '▲', U: '◑', V: '❖', W: '✺', X: '◇',
  Y: '✦', Z: '◎'
}

export function encodeChar(ch: string, mode: CipherMode, shift: number): string {
  const upper = ch.toUpperCase()
  const idx = ALPHABET.indexOf(upper)
  if (idx === -1) return ch
  if (mode === 'caesar') {
    const s = ((shift % 26) + 26) % 26
    return ALPHABET[(idx + s) % 26]
  }
  if (mode === 'atbash') {
    return ALPHABET[25 - idx]
  }
  return SYMBOL_MAP[upper] || upper
}

export function encodeWord(word: string, mode: CipherMode, shift: number): string[] {
  return word.toUpperCase().split('').map(ch => encodeChar(ch, mode, shift))
}

export function buildKeyTable(mode: CipherMode, shift: number): { plain: string; coded: string }[] {
  return ALPHABET.map(plain => ({
    plain,
    coded: encodeChar(plain, mode, shift),
  }))
}

export const SANDI_PUZZLES: SandiPuzzle[] = [
  {
    id: 's1', tier: 1, region: 'Maluku', artifact: 'Peta Rempah Banda',
    clueStory: 'Catatan pelaut menamai pusat rempah pala di Kepulauan Banda dengan satu kata.',
    answer: 'PALA', mode: 'caesar', shift: 1,
    culturalNote: 'Kepulauan Banda di Maluku dikenal sejak lama sebagai penghasil pala berkualitas tinggi dalam jalur niaga Nusantara.'
  },
  {
    id: 's2', tier: 1, region: 'Jawa Barat', artifact: 'Prasasti Sunda',
    clueStory: 'Alat musik bambu bergoyang khas Tatar Sunda yang dimainkan secara harmonis.',
    answer: 'ANGKLUNG', mode: 'caesar', shift: 1,
    culturalNote: 'Angklung berasal dari tradisi masyarakat Sunda dan telah diakui UNESCO sebagai Karya Agung Budaya Lisan dan Nonbendawi.'
  },
  {
    id: 's3', tier: 1, region: 'Sulawesi Selatan', artifact: 'Kompas Pinisi',
    clueStory: 'Perahu layar legendaris pelaut Bugis-Makassar yang mengarungi samudra.',
    answer: 'PINISI', mode: 'caesar', shift: 2,
    culturalNote: 'Kapal Pinisi mencerminkan kecakapan navigasi, gotong royong, dan seni perkapalan masyarakat Bugis-Makassar.'
  },
  {
    id: 's4', tier: 1, region: 'Bali', artifact: 'Lontar Subak',
    clueStory: 'Sistem irigasi tradisional sawah berbasis filosofi Tri Hita Karana di Bali.',
    answer: 'SUBAK', mode: 'caesar', shift: 2,
    culturalNote: 'Subak mengatur pembagian air secara adil dan berkelanjutan antarpetani di Bali.'
  },
  {
    id: 's5', tier: 2, region: 'Kalimantan Timur', artifact: 'Tameng Dayak',
    clueStory: 'Perisai kayu tradisional masyarakat Dayak untuk perlindungan dan upacara adat.',
    answer: 'TELAWANG', mode: 'caesar', shift: 3,
    culturalNote: 'Telawang dihiasi motif ukiran khas yang sarat makna filosofis dan identitas budaya Dayak.'
  },
  {
    id: 's6', tier: 2, region: 'Sumatera Barat', artifact: 'Ukiran Rumah Adat',
    clueStory: 'Atap rumah adat Minangkabau yang melengkung menyerupai tanduk kerbau.',
    answer: 'GONJONG', mode: 'atbash', shift: 0,
    culturalNote: 'Bentuk atap bagonjong pada Rumah Gadang melambangkan keagungan, kemenangan, dan kebersamaan.'
  },
  {
    id: 's7', tier: 2, region: 'Nusa Tenggara Timur', artifact: 'Tenun Flores',
    clueStory: 'Kain tenun ikat tradisional dengan motif khas daerah kepulauan Nusa Tenggara.',
    answer: 'TENUN', mode: 'atbash', shift: 0,
    culturalNote: 'Setiap helai kain tenun Nusantara menyimpan cerita daerah, warna alam, serta ketekunan penenunnya.'
  },
  {
    id: 's8', tier: 2, region: 'Papua', artifact: 'Tifa Sentani',
    clueStory: 'Alat musik pukul berbentuk tabung dari kayu dan kulit hewan dari Papua.',
    answer: 'TIFA', mode: 'caesar', shift: 3,
    culturalNote: 'Tifa digunakan dalam berbagai upacara adat, tarian tradisional, dan penyambutan tamu di Papua dan Maluku.'
  },
  {
    id: 's9', tier: 3, region: 'Yogyakarta & Jawa Tengah', artifact: 'Malam Batik',
    clueStory: 'Lilin cair yang digunakan pembatik untuk menggambar motif di atas kain mori.',
    answer: 'CANTING', mode: 'symbol', shift: 0,
    culturalNote: 'Canting memungkinkan pembatik menorehkan titik dan garis halus bernilai seni tinggi pada kain batik.'
  },
  {
    id: 's10', tier: 3, region: 'Aceh', artifact: 'Syair Serambi',
    clueStory: 'Tarian cepat penuh kekompakan tepuk tangan dan gerakan tubuh dari Aceh.',
    answer: 'SAMAN', mode: 'caesar', shift: 4,
    culturalNote: 'Tari Saman menonjolkan keselarasan gerak, tempo, dan syair tanpa iringan alat musik.'
  },
  {
    id: 's11', tier: 3, region: 'Jawa Timur', artifact: 'Topeng Panji',
    clueStory: 'Pertunjukan seni teater tradisional dengan tokoh-tokoh berkarakter kuat.',
    answer: 'REOG', mode: 'atbash', shift: 0,
    culturalNote: 'Kesenian tradisional memadukan musik, tari, dan cerita rakyat yang diwariskan lintas generasi.'
  },
  {
    id: 's12', tier: 4, region: 'Kepulauan Riau', artifact: 'Gurindam Pulau',
    clueStory: 'Karya sastra lama dua baris berima yang berisi nasihat kebijaksanaan.',
    answer: 'GURINDAM', mode: 'symbol', shift: 0,
    culturalNote: 'Gurindam memuat petuah moral dan etika hidup yang relevan hingga kini.'
  },
  {
    id: 's13', tier: 4, region: 'Maluku Utara', artifact: 'Benteng Ternate',
    clueStory: 'Rempah aromatik berbentuk kuncup bunga kering yang dulu menjadi komoditas dunia.',
    answer: 'CENGKEH', mode: 'caesar', shift: 5,
    culturalNote: 'Cengkeh bersama pala menjadikan kepulauan rempah Nusantara pusat pertemuan budaya dan perdagangan.'
  },
  {
    id: 's14', tier: 4, region: 'Kalimantan Selatan', artifact: 'Pasar Terapung',
    clueStory: 'Jukung atau perahu kayu kecil yang dipakai warga beraktivitas di sungai.',
    answer: 'JUKUNG', mode: 'symbol', shift: 0,
    culturalNote: 'Sungai berperan penting sebagai urat nadi transportasi dan perdagangan di banyak wilayah Nusantara.'
  },
]

export const SANDI_LEVELS: SandiLevel[] = [
  { level: 1, title: 'Penjelajah Pemula', rounds: 3, lives: 4, seconds: 0, showKey: true, tiers: [1] },
  { level: 2, title: 'Pembaca Sandi +1', rounds: 3, lives: 4, seconds: 0, showKey: true, tiers: [1] },
  { level: 3, title: 'Jejak Pelaut', rounds: 3, lives: 4, seconds: 90, showKey: true, tiers: [1] },
  { level: 4, title: 'Pencatat Peta', rounds: 4, lives: 3, seconds: 90, showKey: true, tiers: [1, 2] },
  { level: 5, title: 'Penjaga Budaya', rounds: 4, lives: 3, seconds: 85, showKey: true, tiers: [1, 2] },
  { level: 6, title: 'Sandi Cermin (Atbash)', rounds: 4, lives: 3, seconds: 85, showKey: true, tiers: [2] },
  { level: 7, title: 'Penjelajah Nusantara', rounds: 4, lives: 3, seconds: 80, showKey: true, tiers: [2] },
  { level: 8, title: 'Penerjemah Kode', rounds: 4, lives: 3, seconds: 80, showKey: true, tiers: [2] },
  { level: 9, title: 'Kurir Antar-Pulau', rounds: 5, lives: 3, seconds: 75, showKey: true, tiers: [2, 3] },
  { level: 10, title: 'Ahli Sandi Madya', rounds: 5, lives: 3, seconds: 75, showKey: true, tiers: [2, 3] },
  { level: 11, title: 'Sandi Simbol Kuno', rounds: 5, lives: 3, seconds: 75, showKey: true, tiers: [3] },
  { level: 12, title: 'Peneliti Prasasti', rounds: 5, lives: 3, seconds: 70, showKey: true, tiers: [3] },
  { level: 13, title: 'Pemecah Kode Cepat', rounds: 5, lives: 2, seconds: 65, showKey: true, tiers: [3] },
  { level: 14, title: 'Navigator Budaya', rounds: 5, lives: 2, seconds: 65, showKey: true, tiers: [3, 4] },
  { level: 15, title: 'Kriptografer Pulau', rounds: 5, lives: 2, seconds: 60, showKey: true, tiers: [3, 4] },
  { level: 16, title: 'Master Sandi 1', rounds: 5, lives: 2, seconds: 60, showKey: true, tiers: [4] },
  { level: 17, title: 'Master Sandi 2', rounds: 6, lives: 2, seconds: 60, showKey: true, tiers: [3, 4] },
  { level: 18, title: 'Pengawal Pusaka', rounds: 6, lives: 2, seconds: 55, showKey: false, tiers: [3, 4] },
  { level: 19, title: 'Elit Sandi Nusantara', rounds: 6, lives: 2, seconds: 55, showKey: false, tiers: [4] },
  { level: 20, title: 'Mahakarya Kriptografi', rounds: 6, lives: 1, seconds: 50, showKey: false, tiers: [2, 3, 4] },
]
