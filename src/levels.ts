// Level 1-20 untuk game di Pulau Huruf. Ubah angka di sini kalau mau lebih mudah atau lebih susah.
export const LEVEL_ISLAND = 'Pulau Huruf'
export const LEVEL_GAMES = ['bubble', 'chef', 'runner', 'hoax', 'sandi', 'misteri', 'parlemen', 'sesatpikir', 'auditdata', 'metodologi', 'sintesis', 'biasakademik']
export const MAX_LEVEL = 20

// Properti tambahan untuk game. Kalau "level" kosong (misalnya Mabar), game berjalan seperti biasa.
export type LevelProps = {
  level?: number
  onLevelClear?: (stars: number) => void
  onNextLevel?: () => void
}

export const TIERS = [
  { name: 'Mudah', from: 1, color: '#3fae4a' },
  { name: 'Sedang', from: 6, color: '#2f86e0' },
  { name: 'Sulit', from: 11, color: '#ef8a1d' },
  { name: 'Jagoan', from: 16, color: '#d8493f' }
]

// ---------- Alphabet Bubble Pop ----------
export type BubbleLevel = {
  goal: number      // jumlah jawaban benar untuk lulus
  seconds: number
  lives: number
  bubbles: number   // gelembung huruf per ronde
  speed: number     // pengali kecepatan
  bombEvery: number // jeda bom (detik), 0 = tanpa bom
  maxBombs: number
  similar: number   // jumlah huruf pengecoh yang mirip
  last: number      // peluang ditanya huruf terakhir
}
const B = (goal: number, seconds: number, lives: number, bubbles: number, speed: number, bombEvery: number, maxBombs: number, similar: number, last: number): BubbleLevel =>
  ({ goal, seconds, lives, bubbles, speed, bombEvery, maxBombs, similar, last })
export const BUBBLE_LEVELS: BubbleLevel[] = [
  B(4, 60, 5, 3, 0.70, 0, 0, 0, 0),
  B(5, 60, 5, 3, 0.75, 0, 0, 0, 0),
  B(5, 60, 5, 3, 0.80, 0, 0, 0, 0),
  B(6, 60, 5, 4, 0.82, 0, 0, 0, 0),
  B(7, 60, 5, 4, 0.88, 0, 0, 0, 0),
  B(7, 60, 4, 4, 0.92, 7.0, 1, 0, 0),
  B(8, 60, 4, 4, 0.96, 6.5, 1, 0, 0.15),
  B(8, 60, 4, 4, 1.00, 6.0, 1, 1, 0.2),
  B(9, 60, 4, 4, 1.04, 5.5, 1, 1, 0.25),
  B(10, 60, 4, 5, 1.08, 5.0, 2, 1, 0.3),
  B(10, 60, 3, 5, 1.12, 4.5, 2, 2, 0.3),
  B(11, 60, 3, 5, 1.16, 4.2, 2, 2, 0.35),
  B(11, 60, 3, 5, 1.22, 3.9, 2, 2, 0.35),
  B(12, 60, 3, 5, 1.28, 3.6, 2, 3, 0.4),
  B(12, 60, 3, 5, 1.34, 3.3, 3, 3, 0.4),
  B(13, 60, 3, 6, 1.38, 3.0, 3, 3, 0.45),
  B(13, 58, 3, 6, 1.44, 2.7, 3, 4, 0.45),
  B(14, 58, 3, 6, 1.50, 2.4, 3, 4, 0.5),
  B(15, 56, 3, 6, 1.58, 2.2, 4, 5, 0.5),
  B(16, 55, 3, 6, 1.66, 2.0, 4, 5, 0.5)
]
// Kelompok huruf yang bentuknya mirip, dipakai sebagai pengecoh.
export const LOOKALIKE = ['BDPRS', 'MNWHA', 'EFTLI', 'OQCGD', 'UVYWJ', 'KXYZR', 'SZGCB']

// ---------- Little Word Chef ----------
export const CHEF_WORDS: [string, string][] = [
  ['🍵','TEH'], ['🍰','KUE'], ['🥣','SUP'], ['🍜','MIE'], ['🍠','UBI'],
  ['🍚','NASI'], ['🍢','SATE'], ['🍲','SOTO'], ['🍞','ROTI'], ['🥛','SUSU'], ['🐟','IKAN'], ['🍎','APEL'], ['🧀','KEJU'], ['🍯','MADU'],
  ['🍜','BAKSO'], ['🥚','TELUR'], ['🍊','JERUK'], ['🍈','MELON'], ['🍍','NANAS'], ['🍅','TOMAT'], ['🍩','DONAT'], ['🍕','PIZZA'],
  ['🍌','PISANG'], ['🥭','MANGGA'], ['🥥','KELAPA'], ['🥕','WORTEL'], ['🍇','ANGGUR'], ['🌽','JAGUNG'], ['🍬','PERMEN'], ['🍆','TERONG'], ['🥜','KACANG'], ['🍫','COKLAT'],
  ['🥑','ALPUKAT'], ['🥦','BROKOLI'], ['🥔','KENTANG'], ['🍝','SPAGETI'],
  ['🍉','SEMANGKA'], ['🍓','STROBERI'], ['🥒','MENTIMUN'], ['🍔','HAMBURGER']
]
export type ChefLevel = {
  min: number; max: number // panjang kata
  words: number            // jumlah kata
  decoys: number           // huruf pengecoh
  seconds: number          // 0 = tanpa batas waktu
  lives: number            // batas salah susun
  hint: boolean            // tampilkan contoh tulisan
}
const C = (min: number, max: number, words: number, decoys: number, seconds: number, lives: number, hint = false): ChefLevel =>
  ({ min, max, words, decoys, seconds, lives, hint })
export const CHEF_LEVELS: ChefLevel[] = [
  C(3, 3, 3, 0, 0, 5, true),
  C(3, 3, 4, 0, 0, 5, true),
  C(4, 4, 3, 0, 0, 5, true),
  C(3, 4, 4, 0, 0, 5),
  C(4, 4, 4, 0, 0, 5),
  C(4, 4, 5, 1, 0, 4),
  C(4, 5, 4, 1, 90, 4),
  C(5, 5, 4, 1, 90, 4),
  C(5, 5, 5, 1, 90, 4),
  C(5, 5, 5, 2, 90, 4),
  C(5, 6, 5, 2, 90, 3),
  C(6, 6, 5, 2, 90, 3),
  C(6, 6, 5, 2, 80, 3),
  C(6, 6, 6, 3, 90, 3),
  C(6, 7, 5, 3, 85, 3),
  C(7, 7, 4, 3, 70, 3),
  C(7, 8, 5, 3, 85, 3),
  C(7, 8, 5, 4, 80, 3),
  C(8, 9, 4, 4, 70, 3),
  C(7, 9, 6, 4, 90, 3)
]

// ---------- Progres (disimpan di perangkat, sama seperti skor) ----------
export type Progress = Record<string, number[]> // kunci "pulau:game" -> bintang tiap level
const KEY = 'nq-levels'
export const loadProgress = (): Progress => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {} } catch { return {} } }
export const withStars = (p: Progress, key: string, level: number, stars: number): Progress => {
  const list = Array.from({ length: MAX_LEVEL }, (_, i) => p[key]?.[i] || 0)
  list[level - 1] = Math.max(list[level - 1], stars)
  const next = { ...p, [key]: list }
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* abaikan */ }
  return next
}

// Penjelasan singkat tiap kata, dibacakan dan ditampilkan setelah kata selesai disusun.
export const WORD_INFO: Record<string, string> = {
  TEH: 'Teh adalah minuman dari daun teh yang diseduh air panas.',
  KUE: 'Kue adalah makanan manis yang dibuat dari tepung, telur, dan gula, lalu dipanggang atau dikukus.',
  SUP: 'Sup adalah makanan berkuah hangat berisi sayur atau daging.',
  MIE: 'Mie adalah makanan panjang dan kenyal dari tepung, biasanya dimakan dengan kuah.',
  UBI: 'Ubi adalah umbi yang tumbuh di dalam tanah. Rasanya manis kalau direbus atau dibakar.',
  NASI: 'Nasi adalah beras yang sudah dimasak. Ini makanan pokok kita sehari-hari.',
  SATE: 'Sate adalah daging yang ditusuk lidi, lalu dibakar dan diberi bumbu.',
  SOTO: 'Soto adalah makanan berkuah kuning yang hangat dan gurih.',
  ROTI: 'Roti adalah makanan empuk dari tepung yang dipanggang.',
  SUSU: 'Susu adalah minuman putih bergizi yang membuat tulang kuat.',
  IKAN: 'Ikan adalah hewan yang hidup di air. Dagingnya enak dan bergizi.',
  APEL: 'Apel adalah buah bulat yang renyah, rasanya manis dan sedikit asam.',
  KEJU: 'Keju adalah makanan kuning gurih yang dibuat dari susu.',
  MADU: 'Madu adalah cairan manis yang dibuat oleh lebah.',
  BAKSO: 'Bakso adalah bola daging yang disajikan dengan kuah hangat.',
  TELUR: 'Telur berasal dari ayam. Kuning dan putihnya bisa digoreng atau direbus.',
  JERUK: 'Jeruk adalah buah bulat berwarna oranye, rasanya segar dan banyak airnya.',
  MELON: 'Melon adalah buah besar yang manis dan menyegarkan.',
  NANAS: 'Nanas adalah buah berkulit duri, tapi isinya kuning, manis, dan asam.',
  TOMAT: 'Tomat adalah buah merah yang sering dipakai untuk sayur dan saus.',
  DONAT: 'Donat adalah kue bulat berlubang di tengah, manis dan empuk.',
  PIZZA: 'Pizza adalah roti pipih bulat dengan keju dan topping di atasnya.',
  PISANG: 'Pisang adalah buah panjang berwarna kuning, rasanya manis dan lembut.',
  MANGGA: 'Mangga adalah buah manis berwarna kuning atau hijau dengan biji besar di dalamnya.',
  KELAPA: 'Kelapa adalah buah pohon tinggi. Airnya segar dan dagingnya putih.',
  WORTEL: 'Wortel adalah sayur oranye yang tumbuh di dalam tanah. Baik untuk mata.',
  ANGGUR: 'Anggur adalah buah kecil bulat yang tumbuh bergerombol.',
  JAGUNG: 'Jagung adalah tanaman berbiji kuning yang bisa direbus atau dibakar.',
  PERMEN: 'Permen adalah makanan kecil yang manis. Jangan terlalu banyak, nanti gigi sakit.',
  TERONG: 'Terong adalah sayur berwarna ungu yang empuk kalau dimasak.',
  KACANG: 'Kacang adalah biji kecil yang gurih dan bergizi.',
  COKLAT: 'Coklat adalah makanan manis berwarna cokelat yang dibuat dari biji kakao.',
  ALPUKAT: 'Alpukat adalah buah hijau dengan daging lembut berwarna kuning kehijauan.',
  BROKOLI: 'Brokoli adalah sayur hijau yang bentuknya seperti pohon kecil.',
  KENTANG: 'Kentang adalah umbi yang bisa digoreng, direbus, atau dihaluskan.',
  SPAGETI: 'Spageti adalah mie panjang berasal dari Italia, biasanya diberi saus.',
  SEMANGKA: 'Semangka adalah buah besar berkulit hijau, isinya merah dan sangat berair.',
  STROBERI: 'Stroberi adalah buah kecil berwarna merah dengan rasa manis dan sedikit asam.',
  MENTIMUN: 'Mentimun adalah sayur hijau yang renyah dan menyegarkan.',
  HAMBURGER: 'Hamburger adalah roti bulat berisi daging, sayur, dan keju.'
}
