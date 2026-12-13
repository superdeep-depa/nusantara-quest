import { useCallback, useEffect, useState, type ComponentType } from 'react'
import type { GameProps } from './types'
import LevelSelect from './LevelSelect'
import { LEVEL_GAMES, LEVEL_ISLAND, MAX_LEVEL, loadProgress, withStars, type LevelProps } from './levels'
import { ISLANDS } from './data'
import { useSave, loadSaveFor } from './save'
import { getSession, listAllProfiles } from './auth'
import MapScene from './MapScene'
import Chat from './Chat'
import Mascot from './Mascot'
import Mabar from './MabarScreen'
import BubbleBlast from './BubbleBlast'
import { RunnerHeroSelect } from './QuizRunner'
import { speak, stop as stopVoice, isMuted, setMuted as setVoiceMuted, nextVoice, loadClips, onSpeechChange } from './voice'
import { probeOst, playOst, pickTrack, setOstGame, setOstDuck, hasAnyOst, isOstMuted, setOstMuted } from './ost'
import { FACTS, LINES } from './phrases'
import { GAMES } from './registry'

type Screen = 'map' | 'island' | 'info' | 'mode' | 'char' | 'levels' | 'game' | 'chat' | 'mabar'
// Semua pulau terbuka: peta diberi nilai XP sangat besar supaya tidak ada yang terkunci.
const ALL_OPEN = 999999

// Skor per mini-game per profil, disimpan di perangkat ini & dipakai untuk papan peringkat antar profil.
type Score = { best: number; total: number; plays: number }
type Scores = Record<string, Score>
const LEGACY_SKEY = 'nq-scores'
const scoreKeyFor = (pid?: string) => (pid && pid !== 'guest' ? `nq-scores:${pid}` : LEGACY_SKEY)
const loadScoresFor = (pid?: string): Scores => {
  const k = scoreKeyFor(pid)
  try {
    const raw = localStorage.getItem(k)
    if (raw) return JSON.parse(raw)
    if (k !== LEGACY_SKEY) {
      const leg = localStorage.getItem(LEGACY_SKEY)
      if (leg) return JSON.parse(leg)
    }
  } catch { /* abaikan */ }
  return {}
}
const saveScoresFor = (pid: string | undefined, v: Scores) => {
  try { localStorage.setItem(scoreKeyFor(pid), JSON.stringify(v)) } catch { /* abaikan */ }
}

// Sampul dan cara main tiap mini-game. Tambah entri baru di sini saat ada game baru (kunci = id game di registry).
type Meta = {
  emoji: string
  from: string
  to: string
  accent: string
  motif: string
  genre: string
  skill: string
  difficulty: string
  duration: string
  tagline: string
  how: string[]
}

const META: Record<string, Meta> = {
  bubble: {
    emoji: '🫧',
    from: '#0ea5e9',
    to: '#1d4ed8',
    accent: '#bae6fd',
    motif: 'kavung',
    genre: 'Fonik & Huruf',
    skill: 'Pengenalan Alfabet & Ejaan Awal',
    difficulty: 'Dasar · 20 Level',
    duration: '± 2 Menit',
    tagline: 'Pecahkan gelembung huruf laut Nusantara sesuai bunyi dan kata yang diminta.',
    how: [
      'Perhatikan huruf atau kata yang diminta di bagian atas layar.',
      'Ketuk gelembung yang berisi jawaban yang benar sebelum melayang pergi.',
      'Gelembung benar jadi hijau dan menambah skor. Gelembung salah jadi merah.',
      'Makin banyak yang benar, makin tinggi skor dan koinmu.'
    ]
  },
  chef: {
    emoji: '👨‍🍳',
    from: '#f59e0b',
    to: '#c2410c',
    accent: '#fde68a',
    motif: 'parang',
    genre: 'Kuliner Nusantara',
    skill: 'Susun Kata & Kosakata Pangan',
    difficulty: 'Dasar · 20 Level',
    duration: '± 3 Menit',
    tagline: 'Rangkai huruf menjadi nama hidangan khas dari berbagai penjuru kepulauan.',
    how: [
      'Lihat kata yang harus disusun.',
      'Ketuk huruf di bawah untuk mengisi kotak kosong sesuai urutan.',
      'Kotak benar jadi hijau, kotak salah jadi merah. Coba lagi sampai benar.',
      'Selesaikan kata secepat dan seteliti mungkin untuk skor terbaik.'
    ]
  },
  runner: {
    emoji: '🏃',
    from: '#16a34a',
    to: '#065f46',
    accent: '#bbf7d0',
    motif: 'megamendung',
    genre: 'Petualangan Candi',
    skill: 'Pemahaman Cepat & Wawasan Umum',
    difficulty: 'Dasar · 20 Level',
    duration: '± 3 Menit',
    tagline: 'Berlari melintasi pelataran candi Nusantara sambil memilih gerbang jawaban tepat.',
    how: [
      'Pilih karakter Nusantara (Pandu, Sari, Bimo, Kiki, Raka, atau Dayu) dan level dulu.',
      'Baca pertanyaan di atas. Ada 3 jawaban untuk 3 jalur.',
      'Geser kiri atau kanan, atau ketuk jalurnya, untuk lari ke jawaban yang benar.',
      'Kumpulkan koin. Kalau ada pagar, geser jalur atau lompat dengan tombol panah atas.'
    ]
  },
  hoax: {
    emoji: '🕵️‍♂️',
    from: '#2563eb',
    to: '#4f46e5',
    accent: '#c7d2fe',
    motif: 'kawung',
    genre: 'Literasi Digital',
    skill: 'Verifikasi Fakta & Deteksi Disinformasi',
    difficulty: 'Menengah · 20 Level',
    duration: '± 4 Menit',
    tagline: 'Periksa unggahan viral, lacak sumber asli, dan bongkar rekayasa informasi.',
    how: [
      'Pilih level investigasi yang ingin kamu selesaikan (Level 1–20).',
      'Baca postingan media sosial dengan teliti dan ketuk kalimat mencurigakan untuk menemukan petunjuk.',
      'Gunakan Alat Detektif (Cek Sumber, Komentar Netizen, Tips Detektif) untuk memverifikasi informasi.',
      'Tentukan apakah postingan tersebut termasuk FAKTA, OPINI, atau HOAKS!'
    ]
  },
  sandi: {
    emoji: '🗝️',
    from: '#0d9488',
    to: '#115e59',
    accent: '#99f6e4',
    motif: 'sidomukti',
    genre: 'Kriptografi Budaya',
    skill: 'Pola Sandi & Khazanah Daerah',
    difficulty: 'Menengah · 20 Level',
    duration: '± 4 Menit',
    tagline: 'Pecahkan prasasti dan pesan rahasia yang tersembunyi di balik sandi Nusantara.',
    how: [
      'Pilih level ekspedisi sandi (Level 1–20).',
      'Baca petunjuk budaya daerah dan perhatikan kode tersandi di tiap kotak.',
      'Gunakan Tabel Kunci Sandi (jika aktif) untuk menerjemahkan kode menjadi huruf asli.',
      'Ketik huruf jawaban pada papan huruf untuk membuka pesan rahasia!'
    ]
  },
  misteri: {
    emoji: '🔮',
    from: '#7c3aed',
    to: '#3730a3',
    accent: '#ddd6fe',
    motif: 'truntum',
    genre: 'Investigasi Naratif',
    skill: 'Inferensi Makna & Membaca Tersirat',
    difficulty: 'Menengah · 20 Level',
    duration: '± 5 Menit',
    tagline: 'Selidiki 20 lokasi bersejarah Nusantara dan hubungkan petunjuk tersembunyi.',
    how: [
      'Pilih level penyelidikan yang ingin kamu selesaikan (Level 1–20).',
      'Gunakan tombol Pindai Teks dan ketuk bagian kalimat penting untuk membuka jaringan petunjuk.',
      'Periksa Keterangan Saksi, Peta Hubungan, dan Tips Deduksi untuk menghubungkan fakta.',
      'Pilih kesimpulan tersirat yang paling logis dari pilihan yang tersedia!'
    ]
  },
  parlemen: {
    emoji: '⚖️',
    from: '#1e40af',
    to: '#312e81',
    accent: '#bfdbfe',
    motif: 'parang',
    genre: 'Sidang & Debat',
    skill: 'Struktur Argumen (Tesis, Bukti, Sanggahan)',
    difficulty: 'Lanjut · 20 Level',
    duration: '± 5 Menit',
    tagline: 'Susun pembelaan berbasis bukti di ruang sidang parlemen pelajar Nusantara.',
    how: [
      'Pilih sesi sidang debat yang ingin dimainkan (Level 1–20).',
      'Baca mosi dan klaim lawan, lalu analisis titik lemah argumennya.',
      'Susun kartu Tesis, Bukti, dan Sanggahan paling logis untuk meraih dukungan Dewan Juri!'
    ]
  },
  sesatpikir: {
    emoji: '🧠',
    from: '#9333ea',
    to: '#be185d',
    accent: '#fbcfe8',
    motif: 'kawung',
    genre: 'Logika Kritis',
    skill: 'Deteksi Logical Fallacy & Objektivitas',
    difficulty: 'Lanjut · 20 Level',
    duration: '± 4 Menit',
    tagline: 'Bedah opini publik, tandai cacat logika, dan rumuskan argumen yang jernih.',
    how: [
      'Pilih kasus analisis opini tingkat SMA (Level 1–20).',
      'Ketuk bagian kalimat yang mengandung cacat logika (logical fallacy).',
      'Identifikasi jenis sesat pikirnya dan pilih kalimat revisi yang objektif!'
    ]
  },
  auditdata: {
    emoji: '📊',
    from: '#0284c7',
    to: '#0f766e',
    accent: '#bae6fd',
    motif: 'megamendung',
    genre: 'Literasi Statistik',
    skill: 'Audit Grafik, Skala Sumbu & Sampel',
    difficulty: 'Lanjut · 20 Level',
    duration: '± 4 Menit',
    tagline: 'Uji keakuratan infografis kebijakan publik agar tak terkecoh manipulasi visual.',
    how: [
      'Pilih berkas laporan statistik & infografis (Level 1–20).',
      'Periksa skala sumbu grafik, ukuran sampel, dan total persentase.',
      'Tentukan kejanggalan utama dan pilih pembacaan data yang valid!'
    ]
  },
  metodologi: {
    emoji: '🔬',
    from: '#0f766e',
    to: '#064e3b',
    accent: '#a7f3d0',
    motif: 'sidomukti',
    genre: 'Riset & Eksperimen',
    skill: 'Validitas Desain & Variabel Perancu',
    difficulty: 'Akademik · 20 Level',
    duration: '± 5 Menit',
    tagline: 'Telaah abstrak penelitian ilmiah dan uji ketepatan batas simpulan riset.',
    how: [
      'Pilih studi riset akademik yang ingin ditelaah (Level 1–20).',
      'Periksa variabel kontrol, komposisi sampel, dan dasar pengujian pada abstrak.',
      'Pilih aspek metodologis dan inferensi ilmiah yang paling proporsional!'
    ]
  },
  sintesis: {
    emoji: '📚',
    from: '#4338ca',
    to: '#581c87',
    accent: '#e9d5ff',
    motif: 'truntum',
    genre: 'Kajian Pustaka',
    skill: 'Komparasi & Sintesis Multi-Sumber',
    difficulty: 'Akademik · 20 Level',
    duration: '± 5 Menit',
    tagline: 'Pertemukan dua temuan penelitian berbeda menjadi sintesis akademik utuh.',
    how: [
      'Pilih topik kajian multi-sumber tingkat lanjut (Level 1–20).',
      'Bandingkan kutipan Sumber A dan Sumber B secara cermat.',
      'Tentukan hubungan kedua sumber dan rumusan sintesis yang berimbang!'
    ]
  },
  biasakademik: {
    emoji: '🎓',
    from: '#1e3a8a',
    to: '#0369a1',
    accent: '#dbeafe',
    motif: 'parang',
    genre: 'Etika & Sitasi',
    skill: 'Integritas Rujukan & Netralitas Ilmiah',
    difficulty: 'Akademik · 20 Level',
    duration: '± 5 Menit',
    tagline: 'Jaga integritas karya ilmiah dari bias seleksi sumber dan pelanggaran sitasi.',
    how: [
      'Pilih berkas evaluasi tulisan dan sitasi akademik (Level 1–20).',
      'Kenali nada bahasa, transparansi rujukan, atau potensi bias pemilihan sumber.',
      'Pilih perbaikan atau praktik akademik yang objektif dan beretika!'
    ]
  }
}

const FALLBACK: Meta = {
  emoji: '🎮',
  from: '#8a7cff',
  to: '#d04fd6',
  accent: '#f3e8ff',
  motif: 'kavung',
  genre: 'Petualangan',
  skill: 'Literasi Nusantara',
  difficulty: '20 Level',
  duration: '± 3 Menit',
  tagline: 'Asah ketajaman membaca dan bernalar dalam tantangan Nusantara.',
  how: [
    'Baca petunjuk di layar permainan.',
    'Pilih jawaban yang benar secepat mungkin.',
    'Kumpulkan skor setinggi-tingginya.'
  ]
}
const PALETTE: [string, string][] = [['#4fc3ff', '#2f6fe0'], ['#ffb347', '#e0523a'], ['#6fdc5a', '#0f8a6e'], ['#b48cff', '#d04fd6'], ['#ff8fa3', '#e0527a'], ['#ffd54f', '#f08a1d']]
const EMOJI: [RegExp, string][] = [
  [/bubble|gelembung/, '🫧'], [/chef|masak/, '👨‍🍳'], [/alphabet|huruf/, '🔠'], [/word|kata/, '🔤'],
  [/memory|ingat/, '🧠'], [/quiz|kuis|tebak/, '❓'], [/puzzle|susun/, '🧩'], [/race|balap|cepat/, '🏁'],
  [/story|cerita|baca/, '📖'], [/music|lagu|nada/, '🎵'], [/draw|gambar|warna/, '🎨'], [/match|cocok|pasang/, '🔗']
]
const hash = (t: string) => Array.from(t).reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7)
const metaOf = (id: string): Meta => {
  const g = DEFS[id] as unknown as { title?: string; emoji?: string; how?: string[] }
  const text = `${id} ${g?.title ?? ''}`.toLowerCase()
  if (META[id]) return META[id]
  const known = Object.keys(META).find(k => text.includes(k))
  if (known) return META[known]
  const [from, to] = PALETTE[hash(id) % PALETTE.length]
  const emoji = g?.emoji ?? EMOJI.find(([re]) => re.test(text))?.[1] ?? FALLBACK.emoji
  return { ...FALLBACK, emoji, from, to, how: g?.how ?? FALLBACK.how }
}

// Mini-game Bubble Pop memakai versi baru (bom, kombo, suara). Game lain tetap dari registry.
const DEFS = { ...GAMES, bubble: { ...GAMES.bubble, Component: BubbleBlast } } as unknown as typeof GAMES

export default function App({ onLogout }: { onLogout?: () => void }) {
  const session = getSession()
  const [save, setSave] = useSave()
  const [unlockAll, setUnlockAll] = useState(true)
  const [screen, setScreen] = useState<Screen>('map')
  const [cur, setCur] = useState(0)
  const [run, setRun] = useState(0)
  const [hideMap, setHideMap] = useState(false)
  const [gameId, setGameId] = useState('bubble')
  const GameView = DEFS[gameId].Component as ComponentType<GameProps & LevelProps>
  const [level, setLevel] = useState(1)
  const [progress, setProgress] = useState(loadProgress)
  const [low, setLow] = useState(false)
  const [scores, setScores] = useState<Scores>(() => loadScoresFor(session?.id))
  const [msg, setMsg] = useState('Ketuk sebuah pulau untuk berlayar ke sana. Ketuk Pandu untuk ngobrol!')
  const pick = useCallback((i: number) => { setCur(i); setScreen('island') }, [])
  // Semua ucapan Pandu (peta dan semua mini-game) tampil di gelembung dan ikut dibacakan.
  const say = useCallback((m: string, parts?: string[] | boolean) => { setMsg(m); if (parts === true) speak(m, true); else speak(Array.isArray(parts) ? parts : m) }, [])
  const [clips, setClips] = useState(false)
  useEffect(() => { loadClips().then(setClips) }, [])
  const [mute, setMute] = useState(isMuted)
  // Musik latar (OST) dari file mp3 di public/ost. Lihat src/ost.ts
  const [ostReady, setOstReady] = useState(false)
  const [ostMute, setOstMute] = useState(isOstMuted)
  useEffect(() => { void probeOst(Object.keys(DEFS)).then(() => setOstReady(true)) }, [])
  useEffect(() => { setOstGame(gameId) }, [gameId])
  useEffect(() => { if (ostReady) playOst(pickTrack(screen === 'game' || screen === 'mabar')) }, [ostReady, screen, gameId])
  useEffect(() => onSpeechChange(sp => setOstDuck(sp)), [])
  useEffect(() => () => playOst(null), [])
  useEffect(() => { if (screen !== 'game' && screen !== 'mabar') stopVoice() }, [screen])
  const rainbow = useCallback(() => say(FACTS[Math.floor(Math.random() * FACTS.length)]), [say])
  const talk = useCallback(() => setScreen('chat'), [])
  const it = ISLANDS[cur]
  // level aktif untuk semua mini-game yang terdaftar di LEVEL_GAMES
  const leveled = LEVEL_GAMES.includes(gameId)
  const play = (n: number) => { setLevel(n); setRun(r => r + 1); setScreen('game') }
  // skor dicatat per pulau (tingkat) dan per mini-game
  const record = (key: string, xp: number, coins: number) => {
    setSave(s => ({ xp: s.xp + xp, coins: s.coins + coins, best: Math.max(s.best, xp) }))
    setScores(prev => {
      const o = prev[key] || { best: 0, total: 0, plays: 0 }
      const next = { ...prev, [key]: { best: Math.max(o.best, xp), total: o.total + xp, plays: o.plays + 1 } }
      saveScoresFor(session?.id, next)
      return next
    })
  }
  const finish = (xp: number, coins: number) => record(`${cur}:${gameId}`, xp, coins)
  const sc = (g: string) => scores[`${cur}:${g}`] || { best: 0, total: 0, plays: 0 }

  return (
    <>
      {screen !== 'game' && !hideMap && <MapScene xp={unlockAll ? ALL_OPEN : save.xp} onPick={pick} onRainbow={rainbow} onMascot={talk} msg={msg} low={low} />}
      <div className="hud">
        <div className="stats">
          {session && <span className="pill">{session.avatar} {session.name}</span>}
          <span className="pill">🏆 {save.xp}</span>
          <span className="pill">🪙 {save.coins}</span>
        </div>
        <div className="tbtns">
          <button className="tbtn blue" onClick={talk}>💬 PANDU</button>
          <button className="tbtn green" onClick={() => { const m = !mute; setMute(m); setVoiceMuted(m) }} aria-pressed={!mute}>{mute ? '🔇 SUARA OFF' : '🔊 SUARA ON'}</button>
          {ostReady && hasAnyOst() && <button className="tbtn green" onClick={() => { const m = !ostMute; setOstMute(m); setOstMuted(m) }} aria-pressed={!ostMute}>{ostMute ? '🎵 MUSIK OFF' : '🎵 MUSIK ON'}</button>}
          {!clips && <button className="tbtn teal" onClick={() => { const n = nextVoice(); setMsg(`Suara Pandu: ${n || 'bawaan'}`); speak(LINES.sample, true) }}>🗣️ GANTI SUARA</button>}
          <button className="tbtn gray" onClick={() => setUnlockAll(u => !u)} aria-pressed={unlockAll} title="Ubah mode buka pulau">{unlockAll ? '🔓 SEMUA PULAU' : '🔒 SESUAI XP'}</button>
          <button className="tbtn gray" onClick={() => setLow(l => !l)} aria-pressed={low}>🍃 HEMAT {low ? 'ON' : 'OFF'}</button>
          {onLogout && <button className="tbtn red" onClick={onLogout}>🚪 KELUAR</button>}
        </div>
      </div>
      {screen === 'chat' && <div className="layer"><Chat onClose={() => setScreen('map')} /></div>}

      {screen === 'island' && (
        <div className="layer"><div className="sheet nq-island-sheet">
          <div className="nq-island-head">
            <div>
              <span className="nq-island-region">🧭 Wilayah {it.r} · {it.lv}</span>
              <h2>{it.n}</h2>
              <p className="nq-island-desc">{it.d}</p>
            </div>
            <div className="nq-island-summary">
              <span>🎮 {it.games?.length ?? 0} Wahana</span>
              <span>⭐ {(it.games || []).reduce((sum, gid) => sum + (progress[`${cur}:${gid}`] || []).reduce((a: number, b: number) => a + (b || 0), 0), 0)} Bintang</span>
            </div>
          </div>
          {it.games ? (
            <>
              <div className="gcards nq-pro-cards">
                {it.games.map((id, idx) => {
                  const m = metaOf(id)
                  const st = sc(id)
                  const lvStars = progress[`${cur}:${id}`] || []
                  const cleared = lvStars.filter((s: number) => s > 0).length
                  const totalStars = lvStars.reduce((a: number, b: number) => a + (b || 0), 0)
                  const pct = Math.min(100, Math.round((cleared / MAX_LEVEL) * 100))
                  return (
                    <button key={id} className={`gcard nq-pro-card motif-${m.motif}`} onClick={() => { setGameId(id); setScreen('info') }}>
                      <div className="cover nq-pro-cover" style={{ background: `linear-gradient(145deg, ${m.from}, ${m.to})` }}>
                        <div className="nq-cover-top">
                          <span className="nq-genre-badge">{m.genre}</span>
                          <span className="nq-star-badge">⭐ {totalStars}/{MAX_LEVEL * 3}</span>
                        </div>
                        <div className="nq-medallion" style={{ borderColor: m.accent }}>
                          <span className="cemo">{m.emoji}</span>
                        </div>
                        <span className="nq-num-watermark">0{idx + 1}</span>
                      </div>
                      <div className="nq-pro-body">
                        <div className="nq-pro-meta-row">
                          <span className="nq-diff-tag">{m.difficulty}</span>
                          <span className="nq-dur-tag">⏱ {m.duration}</span>
                        </div>
                        <h3 className="ctitle">{DEFS[id].title}</h3>
                        <p className="nq-tagline">{m.tagline}</p>
                        <div className="nq-skill-box">
                          <span>🎯</span>
                          <span>{m.skill}</span>
                        </div>
                        <div className="nq-prog-wrap">
                          <div className="nq-prog-labels">
                            <span>Progres Level</span>
                            <b>{cleared}/{MAX_LEVEL} ({pct}%)</b>
                          </div>
                          <div className="nq-prog-track">
                            <div className="nq-prog-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${m.from}, ${m.to})` }} />
                          </div>
                        </div>
                        <div className="nq-pro-foot">
                          <span className="cbest">
                            {st.best > 0 ? `🏆 Rekor ${st.best} · ${st.plays}x` : '✨ Siap Dimainkan'}
                          </span>
                          <span className="nq-play-cta">Jelajahi ▶</span>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
              <div className="nq-island-actions">
                <button className="btn ghost" onClick={() => setScreen('map')}>‹ Kembali ke Peta Nusantara</button>
              </div>
            </>
          ) : (
            <><p className="note">Mini-game pulau ini belum dibuat.</p><button className="btn" onClick={() => setScreen('map')}>Kembali</button></>
          )}
        </div></div>
      )}

      {screen === 'info' && (() => {
        const m = metaOf(gameId)
        return (
          <div className="layer"><div className="sheet">
            <div className="hero nq-info-hero" style={{ background: `linear-gradient(145deg,${m.from},${m.to})` }}>
              <div className="nq-medallion lg" style={{ borderColor: m.accent }}><span className="hemo">{m.emoji}</span></div>
              <div className="nq-info-head-text">
                <div className="nq-info-pills">
                  <span>{m.genre}</span>
                  <span>{m.difficulty}</span>
                  <span>⏱ {m.duration}</span>
                </div>
                <h2>{DEFS[gameId].title}</h2>
                <p className="nq-info-tagline">{m.tagline}</p>
                <small>🎯 Fokus: <b>{m.skill}</b> · {it.n} ({it.lv})</small>
              </div>
            </div>
            <div className="info">
              <div className="ibox">
                <div className="rtitle">📖 Cara main</div>
                <ol className="how">{m.how.map((t, i) => <li key={i}>{t}</li>)}</ol>
              </div>
              <div className="ibox rank">
                <div className="rtitle">🏆 Peringkat Pemain & Bintang</div>
                {(() => {
                  const meId = session?.id || 'guest'
                  const entries = new Map<string, { id: string; name: string; avatar: string; best: number; plays: number; me: boolean }>()
                  entries.set(meId, {
                    id: meId,
                    name: session?.name ? `${session.name} (Kamu)` : 'Kamu',
                    avatar: session?.avatar || '🐣',
                    best: sc(gameId).best,
                    plays: sc(gameId).plays,
                    me: true,
                  })
                  for (const prof of listAllProfiles()) {
                    if (entries.has(prof.id)) continue
                    const psc = loadScoresFor(prof.id)[`${cur}:${gameId}`] || { best: 0, total: 0, plays: 0 }
                    const psave = loadSaveFor(prof.id)
                    entries.set(prof.id, {
                      id: prof.id,
                      name: prof.name,
                      avatar: prof.avatar,
                      best: psc.best || psave.best,
                      plays: psc.plays,
                      me: false,
                    })
                  }
                  const ranked = Array.from(entries.values()).sort((a, b) => b.best - a.best).slice(0, 5)
                  return ranked.map((r, idx) => (
                    <div key={r.id} className={`rrow${r.me ? ' me' : ''}`}>
                      <span className="rn">{idx + 1}</span>
                      <b>{r.avatar} {r.name}</b>
                      <span className="rsub">{r.plays}x main</span>
                      <span className="rs">{r.best}</span>
                    </div>
                  ))
                })()}
                <div className="rrow"><span className="rn">⭐</span><b>Bintang Level</b><span className="rsub">Terkumpul</span><span className="rs">{(progress[`${cur}:${gameId}`] || []).reduce((a: number, b: number) => a + (b || 0), 0)}/{MAX_LEVEL * 3}</span></div>
              </div>
            </div>
            <p>
              <button className="btn" onClick={() => setScreen('mode')}>Lanjut ▶</button>{' '}
              <button className="btn ghost" onClick={() => setScreen('island')}>Kembali ke pilihan game</button>
            </p>
          </div></div>
        )
      })()}

      {screen === 'mode' && (
        <div className="layer"><div className="sheet">
          <h2>Pilih Mode Petualangan</h2>
          <div>{DEFS[gameId].title} · {it.n}</div>
          <div className="modes">
            <button className="pane solo" onClick={() => { if (gameId === 'runner') setScreen('char'); else if (leveled) setScreen('levels'); else { setRun(r => r + 1); setScreen('game') } }}><h3>Petualangan Sendiri</h3><ul><li>Kumpulkan skor dan koin</li><li>Semua pulau terbuka</li><li>Kesulitan menyesuaikan</li></ul><span className="em">🧭</span></button>
            <button className="pane multi" onClick={() => setScreen('mabar')}><h3>Mabar Bersama Teman</h3><ul><li>Room dan kode room</li><li>Adu skor bersamaan</li><li>Peringkat tiap ronde</li></ul><span className="em">🏆</span></button>
          </div>
          <p><button className="btn ghost" onClick={() => setScreen('info')}>‹ Kembali</button></p>
        </div></div>
      )}

      {screen === 'char' && <RunnerHeroSelect onNext={() => setScreen(leveled ? 'levels' : 'mode')} onBack={() => setScreen('mode')} />}

      {screen === 'levels' && (() => {
        const m = metaOf(gameId)
        return <LevelSelect title={DEFS[gameId].title} island={it.n} emoji={m.emoji} from={m.from} to={m.to}
          stars={progress[`${cur}:${gameId}`] || []} onPick={play} onBack={() => setScreen(gameId === 'runner' ? 'char' : 'mode')} />
      })()}

      {screen === 'mabar' && (
        <Mabar gameId={gameId} games={DEFS as never} island={cur} onScore={(g, xp, coins) => record(`${cur}:${g}`, xp, coins)}
          onExit={() => setScreen('mode')} onPlaying={setHideMap} say={say} msg={msg} />
      )}

      {screen === 'game' && (
        <div className="layer gamelayer">
          <GameView key={run} onFinish={finish} onQuit={() => setScreen(leveled ? 'levels' : 'map')} onAgain={() => setRun(r => r + 1)} say={say}
            level={leveled ? level : undefined}
            onLevelClear={stars => setProgress(p => withStars(p, `${cur}:${gameId}`, level, stars))}
            onNextLevel={() => play(Math.min(MAX_LEVEL, level + 1))} />
          {gameId !== 'runner' && <div className="dock"><Mascot text={msg} /></div>}
        </div>
      )}
    </>
  )
}
