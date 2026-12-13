// Musik latar (OST) dari file mp3 di folder public/ost.
// Nama file menentukan kapan musik diputar (lihat public/ost/BACA-DULU.txt):
//   peta.mp3        -> peta, pilihan pulau/game, level, obrolan Pandu
//   game.mp3        -> saat bermain (semua game yang tidak punya file sendiri)
//   <idgame>.mp3    -> khusus satu game, mis. bubble.mp3, chef.mp3, runner.mp3 ...
// File yang tidak ada diabaikan begitu saja (tidak ada error, tidak ada suara).

const BASE = '/ost/'
const OST_VOLUME = 0.4   // volume musik (0 sampai 1). Ubah di sini kalau terlalu keras/pelan.
const DUCK_FACTOR = 0.3  // volume musik dikecilkan jadi sekian kali saat Pandu berbicara.
const KEY_MUTE = 'nq_ost_mute'

const exists: Record<string, boolean> = {}
let activeGame = 'bubble'
let el: HTMLAudioElement | null = null
let curName: string | null = null
let wantName: string | null = null
let duck = false
let pending = false
let token = 0
let fade: number | undefined
let muted = (() => { try { return localStorage.getItem(KEY_MUTE) === '1' } catch { return false } })()

const targetVol = () => (muted ? 0 : OST_VOLUME * (duck ? DUCK_FACTOR : 1))

/** Cek file mana yang benar-benar ada (server bisa membalas halaman HTML untuk file yang tidak ada). */
export async function probeOst(gameIds: string[]): Promise<void> {
  const names = ['peta', 'game', ...gameIds]
  await Promise.all(names.map(async n => {
    try {
      const r = await fetch(`${BASE}${n}.mp3`, { method: 'HEAD' })
      exists[n] = r.ok && (r.headers.get('content-type') || '').toLowerCase().startsWith('audio')
    } catch { exists[n] = false }
  }))
}

export const hasAnyOst = () => Object.values(exists).some(Boolean)
export const setOstGame = (id: string) => { activeGame = id }
/** True jika game yang aktif memakai OST dari file (musik buatan bawaan game sebaiknya dimatikan). */
export const customOst = () => !muted && (exists[activeGame] || exists.game || false)

/** Pilih nama track menurut layar yang sedang tampil. */
export function pickTrack(inGame: boolean): string | null {
  if (inGame) return exists[activeGame] ? activeGame : exists.game ? 'game' : null
  return exists.peta ? 'peta' : null
}

function ensureEl(): HTMLAudioElement {
  if (!el) { el = new Audio(); el.loop = true; el.preload = 'auto'; el.volume = 0 }
  return el
}

function rampTo(target: number, ms: number, done?: () => void) {
  window.clearInterval(fade)
  const a = ensureEl()
  const from = a.volume
  const t0 = performance.now()
  fade = window.setInterval(() => {
    const k = Math.min(1, (performance.now() - t0) / ms)
    a.volume = Math.max(0, Math.min(1, from + (target - from) * k))
    if (k >= 1) { window.clearInterval(fade); done?.() }
  }, 40)
}

function apply() {
  const a = ensureEl()
  const my = ++token
  const want = muted ? null : wantName
  if (!want) { rampTo(0, 350, () => { if (my === token) a.pause() }); return }
  if (curName === want && !a.paused) { rampTo(targetVol(), 300); return }
  const play = (reset: boolean) => {
    if (my !== token) return
    if (reset) { curName = want; a.src = `${BASE}${want}.mp3`; a.currentTime = 0 }
    a.volume = 0
    a.play().then(() => { if (my === token) rampTo(targetVol(), 700) }).catch(() => { pending = true })
  }
  if (!a.paused && curName && curName !== want) rampTo(0, 450, () => play(true))
  else if (curName === want) play(false)
  else play(true)
}

/** Putar track dengan nama tertentu (null = hentikan). Memutar track yang sama dua kali tidak mengulang dari awal. */
export function playOst(name: string | null) { wantName = name; apply() }

export const isOstMuted = () => muted
export function setOstMuted(m: boolean) {
  muted = m
  try { localStorage.setItem(KEY_MUTE, m ? '1' : '0') } catch { /* abaikan */ }
  apply()
}
export function setOstDuck(d: boolean) { duck = d; if (el && !el.paused) rampTo(targetVol(), 250) }

// Browser memblokir suara sebelum pengguna menyentuh layar. Mulai musik pada sentuhan pertama.
if (typeof window !== 'undefined') {
  for (const ev of ['pointerdown', 'keydown', 'touchstart']) {
    window.addEventListener(ev, () => { if (pending) { pending = false; apply() } }, { passive: true })
  }
  // Jeda saat tab disembunyikan, lanjut saat kembali.
  document.addEventListener('visibilitychange', () => {
    if (!el) return
    if (document.hidden) el.pause()
    else if (!muted && wantName && curName) el.play().catch(() => { pending = true })
  })
}
