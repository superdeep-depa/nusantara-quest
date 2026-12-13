import { useEffect, useRef, useState } from 'react'
import type { GameProps } from './types'
import { CHEF_LEVELS, CHEF_WORDS, MAX_LEVEL, WORD_INFO, type LevelProps } from './levels'
import './levels.css'
import PauseModal, { PauseButton } from './PauseModal'
import { speak, isMuted, stop as stopVoice } from './voice'

// ---------- Suara ketuk huruf: 3 pilihan ----------
const SND_KEY = 'nq-chef-snd'
const SND = [
  { icon: '🎵', name: 'Nada' },
  { icon: '🗣️', name: 'Bunyi huruf' },
  { icon: '🐥', name: 'Si Kecil' }
]
// Bunyi huruf (bukan nama huruf): S dibaca "sa", B dibaca "ba", dst. Huruf hidup dibaca sesuai bunyinya.
const NAME: Record<string, string> = {
  A:'a', B:'be', C:'ce', D:'de', E:'e', F:'ef', G:'ge', H:'ha', I:'i', J:'je', K:'ka', L:'el', M:'em',
  N:'en', O:'o', P:'pe', Q:'ki', R:'er', S:'es', T:'te', U:'u', V:'fe', W:'we', X:'eks', Y:'ye', Z:'zet'
}
function sayLetter(ch: string, _rate = 1, _pitch = 1.2, delay = 50) {
  if (isMuted()) return
  const label = NAME[ch] || ch.toLowerCase()
  setTimeout(() => { if (!isMuted()) speak(label) }, delay)
}
function sayWord(w: string, delay = 180) {
  if (isMuted()) return
  setTimeout(() => { if (!isMuted()) speak(w.toLowerCase()) }, delay)
}

// ---------- Pembantu yang hilang dari berkas asli ----------
const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
const FOODS = CHEF_WORDS   // daftar kata untuk permainan biasa (tanpa level)
const TOTAL = 8            // jumlah ronde permainan biasa

let actx: AudioContext | undefined
function beep(freq: number, dur = 0.18, type: OscillatorType = 'sine', vol = 0.12) {
  try {
    actx = actx ?? new AudioContext()
    if (actx.state === 'suspended') void actx.resume()
    const o = actx.createOscillator(), g = actx.createGain()
    o.type = type; o.frequency.value = freq
    g.gain.setValueAtTime(vol, actx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur)
    o.connect(g).connect(actx.destination)
    o.start(); o.stop(actx.currentTime + dur)
  } catch { /* browser tidak mendukung audio */ }
}
const NOTES = [261.6, 293.7, 329.6, 349.2, 392, 440, 493.9, 523.3]
// kind: 0 = Nada, 1 = Bunyi huruf, 2 = Si Kecil
function tapSound(kind: number, ch: string) {
  if (isMuted()) return
  const i = Math.max(0, ch.toUpperCase().charCodeAt(0) - 65)
  if (kind === 1) sayLetter(ch)
  else if (kind === 2) { beep(900 + (i % 8) * 90, 0.09, 'triangle', 0.1); setTimeout(() => beep(1300 + (i % 8) * 90, 0.08, 'triangle', 0.08), 70) }
  else beep(NOTES[i % NOTES.length], 0.2, 'sine', 0.12)
}

export default function WordChef({ onFinish, onQuit, onAgain, say, level, onLevelClear, onNextLevel }: GameProps & LevelProps) {
  // Aturan level (kosong = permainan biasa, misalnya Mabar)
  const L = level ? CHEF_LEVELS[level - 1] : undefined
  const [words] = useState(() => L
    ? shuffle(CHEF_WORDS.filter(([, w]) => w.length >= L.min && w.length <= L.max)).slice(0, L.words)
    : shuffle([...FOODS]).slice(0, TOTAL))
  const total = L ? words.length : TOTAL
  const [left, setLeft] = useState(L?.seconds ?? 0)
  const [paused, setPaused] = useState(false)
  const [round, setRound] = useState(0)
  const [tiles, setTiles] = useState<string[]>([])
  const [placed, setPlaced] = useState<number[]>([])
  const [score, setScore] = useState(0)
  const [wrong, setWrong] = useState(0)
  const [state, setState] = useState<'play' | 'ok' | 'bad'>('play')
  const saved = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout>>()
  const next = () => { clearTimeout(timer.current); setRound(r => r + 1) }
  useEffect(() => () => clearTimeout(timer.current), [])
  const [snd, setSnd] = useState(() => { try { return Number(localStorage.getItem(SND_KEY)) % 3 || 0 } catch { return 0 } })
  const nextSnd = () => { const n = (snd + 1) % 3; setSnd(n); try { localStorage.setItem(SND_KEY, String(n)) } catch { /* abaikan */ }; tapSound(n, 'A') }
  useEffect(() => {
    // pancing browser memuat daftar suara lebih awal
    return () => { stopVoice() }
  }, [])
  const timeUp = !!L?.seconds && left <= 0
  const failed = !!L && (wrong >= L.lives || timeUp)
  const won = !!L && round >= total && !failed
  const over = round >= total || failed
  const stars = wrong === 0 ? 3 : wrong === 1 ? 2 : 1
  const word = words[round]?.[1] ?? ''
  const info = WORD_INFO[word] || ''

  useEffect(() => {
    if (over) return
    const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(c => !word.includes(c))
    setTiles(shuffle([...word.split(''), ...shuffle(abc).slice(0, L?.decoys ?? 0)])); setPlaced([]); setState('play')
    say(`Susun ${word.length} huruf menjadi nama makanan!`)
    // eslint-disable-next-line
  }, [round])

  useEffect(() => {
    if (over && !saved.current) {
      saved.current = true; onFinish(score, Math.floor(score / 5))
      if (won) { onLevelClear?.(stars); say(`Hebat! Level ${level} selesai!`) }
      else if (failed) say('Belum berhasil. Ayo coba lagi!')
    }
    // eslint-disable-next-line
  }, [over])

  // Hitung mundur untuk level yang punya batas waktu
  useEffect(() => {
    if (!L?.seconds || over || state === 'ok' || paused) return
    const id = setInterval(() => setLeft(t => Math.max(0, t - 1)), 1000)
    return () => clearInterval(id)
    // eslint-disable-next-line
  }, [over, state === 'ok', paused])

  const put = (i: number) => {
    if (over || paused || state !== 'play' || placed.includes(i)) return
    tapSound(snd, tiles[i])
    const np = [...placed, i]; setPlaced(np)
    if (np.length === word.length) {
      if (np.map(k => tiles[k]).join('') === word) {
        setState('ok'); setScore(s => s + 20)
        // kata diulang, lalu penjelasan singkat
        const parts = ['Lezat!', `${word}.`, ...(info ? [info] : [])]
        say(parts.join(' '), parts)
        timer.current = setTimeout(next, info ? 7000 : 800)
      } else {
        setState('bad'); setWrong(w => w + 1); say('Hampir! Coba susun lagi.')
        setTimeout(() => { setPlaced([]); setState('play') }, 700)
      }
    }
  }
  const take = (pos: number) => { if (state === 'play') setPlaced(placed.filter((_, p) => p !== pos)) }

  return (
    <div className={L ? 'game lvchef' : 'game'}>
      <div className="gtop">
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}><button className="btn ghost" onClick={onQuit}>‹ Keluar</button>{!over && <PauseButton onClick={() => setPaused(true)} />}</div>
        <button className="btn ghost snd" onClick={nextSnd} aria-label={`Suara huruf: ${SND[snd].name}. Ketuk untuk ganti`}>{SND[snd].icon} {SND[snd].name}</button>
        <span className="score">Skor {score}</span>
        <span className="score">{L && `Level ${level} · `}Ronde {Math.min(round + 1, total)}/{total}</span>
        {L && <span className="score">❤️ {Math.max(0, L.lives - wrong)}{L.seconds > 0 && ` · ⏱️ ${left}d`}</span>}
      </div>
      {!over ? (
        <>
          <div className="ask">{words[round][0]}<b>Susun nama makanannya</b>{L?.hint && <small>{word}</small>}</div>
          <div className="chef">
            <div className="row">
              {word.split('').map((_, p) => (
                <button key={p} className={'slot ' + (placed[p] !== undefined ? state : '')} onClick={() => take(p)} aria-label={'Kotak ' + (p + 1)}>
                  {placed[p] !== undefined ? tiles[placed[p]] : ''}
                </button>
              ))}
            </div>
            {state === 'ok' && info && (
              <div className="wordinfo" aria-live="polite">
                <b>{words[round][0]} {word}</b>
                <p>{info}</p>
                <button className="btn" onClick={next}>Lanjut ▶</button>
              </div>
            )}
            <div className="row">
              {tiles.map((t, i) => (
                <button key={i} className="tile" disabled={placed.includes(i)} onClick={() => put(i)}>{t}</button>
              ))}
            </div>
          </div>
        </>
      ) : L ? (
        <div className="field">
          <div className="sheet res">
            <div className="big">{won ? '⭐'.repeat(stars) : '💪'}</div>
            <h2>{won ? `Level ${level} selesai!` : timeUp ? 'Waktu habis!' : 'Kesempatan habis!'}</h2>
            <p>Skor {score} · +{score} XP · +{Math.floor(score / 5)} 🪙 · salah {wrong}x</p>
            <div className="lvactions">
              {won && level! < MAX_LEVEL && <button className="btn" onClick={onNextLevel}>Level {level! + 1} ▶</button>}
              <button className={won ? 'btn ghost' : 'btn'} onClick={onAgain}>Ulangi level</button>
              <button className="btn ghost" onClick={onQuit}>Pilih level</button>
            </div>
          </div>
        </div>
      ) : (
        <div className="field">
          <div className="sheet res">
            <div className="big">🍳</div>
            <h2>Masakan selesai!</h2>
            <p>Skor {score} · +{score} XP · +{Math.floor(score / 5)} 🪙 · salah {wrong}x</p>
            <button className="btn" onClick={onAgain}>Masak lagi</button> <button className="btn ghost" onClick={onQuit}>Kembali ke peta</button>
          </div>
        </div>
      )}
      <PauseModal
        open={paused && !over}
        title="Little Word Chef"
        subtitle={`${L ? `Level ${level} · ` : ''}Ronde ${Math.min(round + 1, total)}/${total} · Skor ${score}`}
        goal="Melatih ejaan, urutan huruf, dan pemahaman kosakata kuliner serta budaya Nusantara."
        onResume={() => setPaused(false)}
        onRestart={onAgain}
        onQuit={onQuit}
      />
    </div>
  )
}
