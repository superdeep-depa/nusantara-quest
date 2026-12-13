// Semua kalimat yang diucapkan Pandu. Dipakai game (untuk diputar) dan skrip pembuat suara (untuk direkam).
// Ubah kalimat di sini, lalu jalankan lagi: npm run suara

export const WORDS: [string, string][] = [
  ['RUMAH', '🏠'], ['BUKU', '📚'], ['KUCING', '🐱'], ['IKAN', '🐟'], ['BUNGA', '🌸'], ['MATAHARI', '☀️'], ['BULAN', '🌙'],
  ['BINTANG', '⭐'], ['API', '🔥'], ['AIR', '💧'], ['APEL', '🍎'], ['PISANG', '🍌'], ['SEPEDA', '🚲'], ['MOBIL', '🚗'],
  ['PERAHU', '⛵'], ['GAJAH', '🐘'], ['HARIMAU', '🐯'], ['BURUNG', '🐦'], ['KELINCI', '🐰'], ['TOPI', '🧢'],
  ['SEPATU', '👟'], ['PAYUNG', '☂️'], ['JAM', '⏰'], ['KAPAL', '🚢'], ['GUNUNG', '⛰️'], ['HUJAN', '🌧️'], ['PADI', '🌾'], ['KELAPA', '🥥']
]

export const FACTS = [
  'Pelangi muncul saat cahaya matahari terurai oleh tetesan air. Warnanya: mejikuhibiniu!',
  'Pelangi: merah, jingga, kuning, hijau, biru, nila, ungu. Hafal tidak?',
  'Membaca 15 menit sehari bisa menambah banyak kosakata baru lho!',
  'Kata "pelangi" berasal dari "pelangi-langi", artinya lengkung di langit.'
]

export const PRAISE = ['Yeay, pintar sekali!', 'Horee, benar!', 'Wah, hebat!', 'Mantap, kamu pintar!', 'Betul sekali, ya!', 'Keren, teruskan ya!']

export const LINES = {
  intro: 'Halo teman! Yuk, kita main. Pecahkan gelembung huruf yang benar ya. Tapi hati-hati, jangan sentuh bom!',
  combo: 'Wah, kamu benar terus!',
  level: 'Yeay, naik level! Gelembungnya jadi lebih cepat lho.',
  bomb: 'Duar! Waduh, bomnya meledak! Jangan sentuh bom ya.',
  miss: 'Yah, gelembungnya terbang pergi. Tidak apa-apa, ayo coba lagi!',
  ice: 'Wah, es! Waktu jadi pelan-pelan. Ayo cepat pecahkan!',
  heart: 'Horee, kamu dapat satu hati lagi!',
  ten: 'Ayo ayo, tinggal sepuluh detik lagi! Semangat!',
  overLives: 'Yah, hatinya habis. Tidak apa-apa, ayo main lagi!',
  overHigh: 'Waktu habis! Wah, kamu hebat sekali!',
  overLow: 'Waktu habis. Ayo main lagi, kamu pasti bisa!',
  sample: 'Halo teman-teman! Aku Pandu. Yuk, kita main bersama!'
}

export const promptFirst = (w: string) => `Ayo cari huruf pertama dari kata ${w}. ${w}, diawali huruf apa ya? Pecahkan gelembungnya!`
export const promptLast = (w: string) => `Wah, sekarang lebih seru! Cari huruf terakhir dari kata ${w}. ${w}, diakhiri huruf apa ya? Ayo pecahkan!`
export const hintWrong = (w: string, mode: 'first' | 'last', target: string) =>
  `Ups, belum tepat. ${w} ${mode === 'first' ? 'diawali' : 'diakhiri'} huruf ${target}. Tidak apa-apa, coba lagi ya!`

// Daftar lengkap kalimat unik yang perlu direkam.
export function allPhrases(): string[] {
  const out: string[] = [...Object.values(LINES), ...PRAISE, ...FACTS]
  for (const [w] of WORDS) {
    out.push(promptFirst(w), promptLast(w), hintWrong(w, 'first', w[0]), hintWrong(w, 'last', w[w.length - 1]))
  }
  return [...new Set(out.map(t => t.replace(/\s+/g, ' ').trim()))]
}
