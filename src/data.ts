export type Island = { n: string; r: string; lv: string; x: number; z: number; need: number; d: string; games?: string[] }
// Tambah pulau/game baru cukup dengan menambah item di sini.
export const ISLANDS: Island[] = [
  { n: 'Pulau Huruf', lv: 'Usia 4–12 th', r: 'Sumatra', x: 0, z: 10, need: 0, d: 'Kenali huruf, kata, dan cerita sederhana.', games: ['bubble', 'chef', 'runner'] },
  { n: 'Kepulauan Misteri', lv: 'Usia 13–15 th', r: 'Maluku', x: -10, z: 0, need: 80, d: 'Pecahkan misteri dari petunjuk tersirat, lawan hoaks, dan buka sandi Nusantara.', games: ['hoax', 'sandi', 'misteri'] },
  { n: 'Arena Argumentasi', lv: 'Usia 16–18 th', r: 'Sulawesi', x: 0, z: -10, need: 160, d: 'Latih berpikir kritis lewat sidang debat, deteksi sesat pikir, dan audit data.', games: ['parlemen', 'sesatpikir', 'auditdata'] },
  { n: 'Puncak Literasi', lv: 'Usia 19 th ke atas', r: 'Papua', x: 10, z: 0, need: 240, d: 'Literasi akademik untuk analisis metodologi riset, sintesis sumber, dan etika sitasi.', games: ['metodologi', 'sintesis', 'biasakademik'] }
]
export const WORDS: [string, string][] = [['🍌','PISANG'],['⚽','BOLA'],['🐱','KUCING'],['🍎','APEL'],['🚗','MOBIL'],['🐟','IKAN'],['🐄','SAPI'],['🐑','DOMBA'],['🏠','RUMAH'],['🎩','TOPI'],['🍚','NASI'],['🦜','BURUNG']]
