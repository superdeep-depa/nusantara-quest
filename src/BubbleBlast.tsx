import { customOst } from './ost'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { speak, isMuted, setMuted as setVoiceMuted, stop as stopVoice, onSpeechChange } from './voice'
import { WORDS, PRAISE, LINES, promptFirst, promptLast, hintWrong } from './phrases'
import { BUBBLE_LEVELS, LOOKALIKE, MAX_LEVEL, type LevelProps } from './levels'
import './levels.css'
import PauseModal, { PauseButton } from './PauseModal'

type Props = {
  onFinish: (xp: number, coins: number) => void
  onQuit: () => void
  onAgain?: () => void
  say: (m: string, parts?: string[]) => void
  multiplayer?: boolean
} & LevelProps
type Kind = 'letter' | 'bomb' | 'ice' | 'heart'
type Item = { id: number; kind: Kind; ch: string; ok: boolean; x: number; y: number; vy: number; ph: number; size: number }
type Fx = { id: number; x: number; y: number; t: string; cls: string }
type Spark = { id: number; x: number; y: number; dx: number; dy: number; c: string }
type Game = {
  items: Item[]; nid: number; t: number
  word: string; emo: string; target: string; prompt: string; mode: 'first' | 'last'
  round: number; combo: number; maxCombo: number; score: number; lives: number; correct: number; level: number
  timeLeft: number; frozen: number; nextBomb: number; nextBonus: number
  phase: 'intro' | 'play' | 'over'; intro: number; started: boolean; reported: boolean
  shake: number; flash: number; used: number[]; hurt: number; won: boolean
}

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const GAME_SECONDS = 60
const LIVES_MAX = 5
const starsFor = (hurt: number) => (hurt === 0 ? 3 : hurt === 1 ? 2 : 1)

// ---------- Suara (dibuat langsung oleh browser, tanpa file audio) ----------
let MUTE = false
let ctx: AudioContext | null = null
function audio(): AudioContext | null {
  try {
    if (!ctx) {
      const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      ctx = new C()
    }
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch { return null }
}
let master: GainNode | null = null
function out(a: AudioContext): AudioNode {
  if (!master) {
    master = a.createGain(); master.gain.value = 0.9
    const c = a.createDynamicsCompressor()
    master.connect(c); c.connect(a.destination)
  }
  return master
}
function noiseBuf(a: AudioContext, dur: number) {
  const n = Math.floor(a.sampleRate * dur)
  const buf = a.createBuffer(1, n, a.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1
  return buf
}
// Ledakan bom: retakan tajam + gemuruh yang makin dalam + dentuman rendah + puing berjatuhan.
function boom() {
  if (MUTE) return
  const a = audio(); if (!a) return
  const t = a.currentTime
  const crack = a.createBufferSource(); crack.buffer = noiseBuf(a, 0.1)
  const hp = a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1500
  const cg = a.createGain(); cg.gain.setValueAtTime(0.9, t); cg.gain.exponentialRampToValueAtTime(0.001, t + 0.09)
  crack.connect(hp); hp.connect(cg); cg.connect(out(a)); crack.start(t)
  const rum = a.createBufferSource(); rum.buffer = noiseBuf(a, 1.2)
  const lp = a.createBiquadFilter(); lp.type = 'lowpass'
  lp.frequency.setValueAtTime(2400, t); lp.frequency.exponentialRampToValueAtTime(80, t + 1.1)
  const rg = a.createGain(); rg.gain.setValueAtTime(1, t); rg.gain.exponentialRampToValueAtTime(0.001, t + 1.2)
  rum.connect(lp); lp.connect(rg); rg.connect(out(a)); rum.start(t)
  const o = a.createOscillator(); o.type = 'sine'
  o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(32, t + 0.6)
  const og = a.createGain(); og.gain.setValueAtTime(1, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.8)
  o.connect(og); og.connect(out(a)); o.start(t); o.stop(t + 0.85)
  for (let i = 0; i < 5; i++) {
    const w = t + 0.25 + Math.random() * 0.6
    const d = a.createBufferSource(); d.buffer = noiseBuf(a, 0.06)
    const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 600 + Math.random() * 2200
    const dg = a.createGain(); dg.gain.setValueAtTime(0.25, w); dg.gain.exponentialRampToValueAtTime(0.001, w + 0.06)
    d.connect(bp); bp.connect(dg); dg.connect(out(a)); d.start(w)
  }
}
function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.12, when = 0, slide = 0) {
  if (MUTE) return
  const a = audio(); if (!a) return
  const t = a.currentTime + when
  const o = a.createOscillator(), g = a.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(out(a))
  o.start(t); o.stop(t + dur + 0.03)
}
function noise(dur: number, vol = 0.25) {
  if (MUTE) return
  const a = audio(); if (!a) return
  const n = Math.floor(a.sampleRate * dur)
  const buf = a.createBuffer(1, n, a.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n)
  const s = a.createBufferSource(), g = a.createGain()
  s.buffer = buf; g.gain.value = vol
  s.connect(g).connect(out(a)); s.start()
}
const SFX = {
  pop: (c: number) => { tone(440 + Math.min(c, 10) * 60, 0.12, 'sine', 0.18, 0, 260); tone(880 + Math.min(c, 10) * 90, 0.08, 'triangle', 0.06, 0.02) },
  combo: () => [523, 659, 784].forEach((f, i) => tone(f, 0.14, 'triangle', 0.14, i * 0.07)),
  level: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'square', 0.07, i * 0.08)),
  wrong: () => tone(220, 0.25, 'sawtooth', 0.12, 0, -120),
  bomb: () => boom(),
  ice: () => [1200, 1500, 1900].forEach((f, i) => tone(f, 0.2, 'sine', 0.08, i * 0.06)),
  heal: () => [523, 659, 880].forEach((f, i) => tone(f, 0.16, 'sine', 0.12, i * 0.07)),
  miss: () => tone(300, 0.2, 'triangle', 0.1, 0, -150),
  tick: () => tone(900, 0.06, 'square', 0.05),
  go: () => { tone(660, 0.25, 'square', 0.07); tone(990, 0.3, 'square', 0.07, 0.1) },
  over: () => [523, 466, 415, 330].forEach((f, i) => tone(f, 0.25, 'triangle', 0.14, i * 0.16))
}
const PENTA = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3]
const shuffle = <T,>(a: T[]) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const reduceMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export default function BubbleBlast(props: Props) {
  const P = useRef(props); P.current = props
  // Aturan level (kosong = permainan biasa, misalnya Mabar)
  const L = props.level && !props.multiplayer ? BUBBLE_LEVELS[props.level - 1] : undefined
  const seconds = (L?.seconds ?? GAME_SECONDS) + 20
  const fieldRef = useRef<HTMLDivElement>(null)
  const G = useRef<Game>({
    items: [], nid: 1, t: 0, word: '', emo: '', target: '', prompt: '', mode: 'first',
    round: 0, combo: 0, maxCombo: 0, score: 0, lives: L?.lives ?? 3, correct: 0, level: L ? props.level! : 1,
    timeLeft: seconds, frozen: 0, nextBomb: 4.5, nextBonus: 12,
    phase: props.multiplayer ? 'play' : 'intro', intro: 3.2, started: false, reported: false,
    shake: 0, flash: 0, used: [], hurt: 0, won: false
  })
  const [, force] = useState(0)
  const [fx, setFx] = useState<Fx[]>([])
  const [sparks, setSparks] = useState<Spark[]>([])
  const [muted, setMuted] = useState(isMuted)
  const [paused, setPaused] = useState(false)
  const [panduSpeaking, setPanduSpeaking] = useState(false)
  const speechHoldRef = useRef(0)
  const pausedRef = useRef(false)
  pausedRef.current = paused
  MUTE = muted

  useEffect(() => {
    return onSpeechChange((speaking, remMs) => {
      setPanduSpeaking(speaking)
      if (speaking) {
        speechHoldRef.current = Math.max(speechHoldRef.current, Math.min(9.0, remMs / 1000 + 0.3))
      } else {
        speechHoldRef.current = 0
      }
    })
  }, [])

  useEffect(() => { setVoiceMuted(muted) }, [muted])

  const float = (x: number, y: number, t: string, cls: string) => {
    const id = G.current.nid++
    setFx(a => [...a.slice(-12), { id, x, y, t, cls }])
    setTimeout(() => setFx(a => a.filter(i => i.id !== id)), 900)
  }
  const burst = (x: number, y: number, colors: string[]) => {
    const n = 10, base = G.current.nid
    G.current.nid += n
    const arr: Spark[] = Array.from({ length: n }, (_, k) => {
      const ang = (k / n) * 6.283 + Math.random() * 0.5, d = 40 + Math.random() * 50
      return { id: base + k, x, y, dx: Math.cos(ang) * d, dy: Math.sin(ang) * d, c: colors[k % colors.length] }
    })
    setSparks(a => [...a.slice(-60), ...arr])
    setTimeout(() => setSparks(a => a.filter(s => s.id < base || s.id >= base + n)), 700)
  }

  const baseSpeed = (H: number) => (H / 7) * (L ? L.speed : 1 + (G.current.level - 1) * 0.12)

  const spawn = (kind: Kind, H: number) => {
    const g = G.current
    g.items.push({
      id: g.nid++, kind, ch: kind === 'bomb' ? '💣' : kind === 'ice' ? '❄️' : '💖', ok: false,
      x: 0.1 + Math.random() * 0.8, y: H + 20, vy: -(baseSpeed(H) * (0.9 + Math.random() * 0.4)), ph: Math.random() * 6.28, size: 70
    })
    if (kind === 'bomb') noise(0.3, 0.05) // desis sumbu bom
  }

  const newRound = (H: number, lead: string[] = []) => {
    const g = G.current
    g.items = g.items.filter(i => i.kind !== 'letter')
    g.round++
    let wi = 0
    do { wi = Math.floor(Math.random() * WORDS.length) } while (g.used.includes(wi))
    g.used = [...g.used.slice(-6), wi]
    const [word, emo] = WORDS[wi]
    g.word = word; g.emo = emo
    g.mode = (L ? Math.random() < L.last : g.round > 3 && Math.random() < 0.35) ? 'last' : 'first'
    g.target = g.mode === 'first' ? word[0] : word[word.length - 1]
    const pool = ALPHA.split('').filter(c => c !== g.target)
    const letters = [g.target]
    const count = L?.bubbles ?? 4
    if (L?.similar) {
      const near = shuffle(Array.from(new Set(LOOKALIKE.filter(s => s.includes(g.target)).join(''))).filter(c => c !== g.target))
      for (const c of near.slice(0, Math.min(L.similar, count - 1))) letters.push(pool.splice(pool.indexOf(c), 1)[0])
    }
    while (letters.length < count) letters.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
    shuffle(letters)
    const slots = shuffle(Array.from({ length: count }, (_, i) => 0.14 + (i * 0.72) / (count - 1)))
    letters.forEach((ch, i) => g.items.push({
      id: g.nid++, kind: 'letter', ch, ok: ch === g.target, x: Math.max(0.1, Math.min(0.9, slots[i] + (Math.random() - 0.5) * 0.06)),
      y: H + 10 + i * 70, vy: -(baseSpeed(H) * (0.85 + Math.random() * 0.3)), ph: Math.random() * 6.28, size: 78
    }))
    g.prompt = g.mode === 'first' ? promptFirst(word) : promptLast(word)
    const parts = [...(lead.length ? lead : g.round === 1 ? [LINES.intro] : []), g.prompt]
    speechHoldRef.current = Math.max(speechHoldRef.current, Math.min(8.0, parts.join(' ').length * 0.11 + 0.8))
    P.current.say(parts.join(' '), parts)
  }

  const end = (why: 'time' | 'lives' = 'time') => {
    const g = G.current
    if (g.phase === 'over') return
    g.phase = 'over'
    SFX.over()
    const coins = Math.floor(g.score / 15)
    if (L) {
      const m = g.won ? `Hebat! Level ${g.level} selesai!` : 'Belum berhasil. Ayo coba lagi!'
      P.current.say(m)
    } else if (why === 'lives') P.current.say(`${LINES.overLives} Skormu ${g.score}.`, [LINES.overLives])
    else if (g.score >= 100) P.current.say(`${LINES.overHigh} Skormu ${g.score}!`, [LINES.overHigh])
    else P.current.say(`${LINES.overLow} Skormu ${g.score}.`, [LINES.overLow])
    if (!g.reported) {
      g.reported = true; P.current.onFinish(g.score, coins)
      if (g.won) P.current.onLevelClear?.(starsFor(g.hurt))
    }
    force(n => n + 1)
  }

  const hit = (id: number) => {
    if (pausedRef.current) return
    speechHoldRef.current = 0
    const g = G.current
    if (g.phase !== 'play') return
    const it = g.items.find(i => i.id === id)
    if (!it) return
    const f = fieldRef.current
    const W = f?.clientWidth || 360, H = f?.clientHeight || 500
    const px = it.x * W, py = it.y + it.size / 2
    g.items = g.items.filter(i => i !== it)

    if (it.kind === 'letter' && it.ok) {
      g.combo++; g.maxCombo = Math.max(g.maxCombo, g.combo)
      const mult = 1 + Math.min(4, Math.floor(g.combo / 3))
      const pts = 10 * mult
      g.score += pts; g.correct++
      SFX.pop(g.combo)
      burst(px, py, ['#6fdc5a', '#ffc43d', '#ffffff'])
      float(px, py, `+${pts}`, 'gain')
      if (g.combo >= 3 && g.combo % 3 === 0) { float(px, py - 40, `KOMBO x${mult}!`, 'combo'); SFX.combo() }
      const lead = [PRAISE[Math.floor(Math.random() * PRAISE.length)]]
      if (g.combo >= 3 && g.combo % 3 === 0) lead.push(LINES.combo)
      if (L && g.correct >= L.goal) { g.won = true; end(); return }
      if (!L && g.correct % 5 === 0) {
        g.level++; SFX.level()
        float(W / 2, H / 3, `LEVEL ${g.level}!`, 'level')
        lead.push(LINES.level)
      }
      newRound(H, lead)
      return
    }
    if (it.kind === 'letter') {
      g.combo = 0; g.lives--; g.hurt++; g.shake = 0.3
      SFX.wrong(); burst(px, py, ['#ff6b6b', '#ffb3b3'])
      float(px, py, '−❤️', 'bad')
      if (g.lives <= 0) { end('lives'); return }
      P.current.say(hintWrong(g.word, g.mode, g.target))
      return
    }
    if (it.kind === 'bomb') {
      g.combo = 0; g.lives--; g.hurt++; g.shake = 0.7; g.flash = 0.5
      SFX.bomb(); burst(px, py, ['#ff6b6b', '#ffc43d', '#ff9f43', '#333333'])
      float(px, py, 'BOOM! −❤️', 'bad')
      if (g.lives <= 0) { end('lives'); return }
      newRound(H, [LINES.bomb])
      return
    }
    if (it.kind === 'ice') {
      g.frozen = 4; SFX.ice(); burst(px, py, ['#9be7ff', '#ffffff'])
      float(px, py, 'BEKU! 4 detik', 'combo')
      P.current.say(LINES.ice)
      return
    }
    g.lives = Math.min(LIVES_MAX, g.lives + 1); SFX.heal()
    burst(px, py, ['#ff8fa3', '#ffffff'])
    float(px, py, '+❤️', 'gain')
    P.current.say(LINES.heart)
  }

  const step = (dt: number) => {
    if (pausedRef.current) return
    const g = G.current
    const H = fieldRef.current?.clientHeight || 500
    g.t += dt
    if (g.shake > 0) g.shake = Math.max(0, g.shake - dt * 1.6)
    if (g.flash > 0) g.flash = Math.max(0, g.flash - dt * 2)
    if (g.phase === 'intro') {
      const prev = Math.ceil(g.intro)
      g.intro -= dt
      if (Math.ceil(g.intro) !== prev && g.intro > 0) SFX.tick()
      if (g.intro <= 0) { g.phase = 'play'; SFX.go() }
      return
    }
    if (g.phase !== 'play') return
    if (!g.started) { g.started = true; newRound(H) }
    if (speechHoldRef.current > 0) {
      speechHoldRef.current = Math.max(0, speechHoldRef.current - dt)
      // Biarkan gelembung melayang pelan (0.22x) saat Pandu berbicara agar tidak kabur sebelum kalimat selesai
      for (const it of g.items) it.y += it.vy * 0.22 * dt
      return
    }
    const before = Math.ceil(g.timeLeft)
    g.timeLeft -= dt
    const after = Math.ceil(g.timeLeft)
    if (after !== before && after <= 5 && after >= 1) SFX.tick()
    if (after !== before && after === 10) P.current.say(LINES.ten)
    if (g.timeLeft <= 0) { g.timeLeft = 0; end('time'); return }
    const slow = g.frozen > 0 ? 0.25 : 1
    if (g.frozen > 0) g.frozen = Math.max(0, g.frozen - dt)
    for (const it of g.items) it.y += it.vy * slow * dt
    let missed = false
    g.items = g.items.filter(it => {
      if (it.y < -it.size - 10) { if (it.kind === 'letter' && it.ok) missed = true; return false }
      return true
    })
    if (missed) { g.combo = 0; SFX.miss(); newRound(H, [LINES.miss]) }
    g.nextBomb -= dt
    if (g.nextBomb <= 0 && (!L || L.bombEvery > 0)) {
      if (g.items.filter(i => i.kind === 'bomb').length < (L ? L.maxBombs : 2 + Math.floor(g.level / 3))) spawn('bomb', H)
      g.nextBomb = (L ? L.bombEvery : Math.max(1.1, 3.6 - g.level * 0.3)) * (0.7 + Math.random() * 0.6)
    }
    g.nextBonus -= dt
    if (g.nextBonus <= 0) {
      spawn(g.lives < LIVES_MAX && Math.random() < 0.5 ? 'heart' : 'ice', H)
      g.nextBonus = 14 + Math.random() * 8
    }
  }

  useEffect(() => {
    let raf = 0, last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      step(dt)
      force(n => n + 1)
      if (G.current.phase !== 'over') raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Musik latar sederhana (nada pentatonik lembut)
  useEffect(() => {
    let n = 0
    const id = setInterval(() => {
      if (MUTE || customOst() || pausedRef.current || G.current.phase !== 'play') return
      n++
      tone(PENTA[Math.floor(Math.random() * PENTA.length)], 0.5, 'triangle', 0.035)
      if (n % 4 === 0) tone(130.8, 0.7, 'sine', 0.05)
    }, 340)
    return () => { clearInterval(id); stopVoice() }
  }, [])

  const g = G.current
  const stars = g.score >= 200 ? 3 : g.score >= 100 ? 2 : g.score >= 40 ? 1 : 0

  if (g.phase === 'over' && L) {
    return (
      <div className="game bb">
        <div className="gtop"><button className="btn ghost" onClick={props.onQuit}>Keluar</button></div>
        <div className="res" aria-live="polite">
          <div className="big">{g.won ? '⭐'.repeat(starsFor(g.hurt)) : '💪'}</div>
          <h2>{g.won ? `Level ${g.level} selesai!` : `Level ${g.level} belum lulus`}</h2>
          <p>Skor {g.score} · Benar {g.correct}/{L.goal}</p>
          <p className="lvactions">
            {g.won && g.level < MAX_LEVEL && <button className="btn" onClick={props.onNextLevel}>Level {g.level + 1} ▶</button>}
            <button className={g.won ? 'btn ghost' : 'btn'} onClick={props.onAgain}>Ulangi level</button>
            <button className="btn ghost" onClick={props.onQuit}>Pilih level</button>
          </p>
        </div>
      </div>
    )
  }

  if (g.phase === 'over') {
    return (
      <div className="game bb">
        <div className="gtop"><button className="btn ghost" onClick={props.onQuit}>Keluar</button></div>
        <div className="res" aria-live="polite">
          <div className="big">{stars ? '⭐'.repeat(stars) : '💪'}</div>
          <h2>{g.score} poin</h2>
          <p>Benar {g.correct} · Kombo terbaik {g.maxCombo} · Level {g.level}</p>
          {props.multiplayer
            ? <p>Menunggu pemain lain selesai…</p>
            : <p><button className="btn" onClick={props.onAgain}>Main lagi</button></p>}
        </div>
      </div>
    )
  }

  const shaking = g.shake > 0 && !reduceMotion()
  const fieldStyle: CSSProperties | undefined = shaking
    ? { transform: `translate(${(Math.random() - 0.5) * g.shake * 16}px, ${(Math.random() - 0.5) * g.shake * 16}px)` }
    : undefined
  const mult = 1 + Math.min(4, Math.floor(g.combo / 3))

  return (
    <div className="game bb">
      <div className="gtop">
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}><button className="btn ghost" onClick={props.onQuit}>‹ Keluar</button><PauseButton onClick={() => setPaused(true)} /></div>
        <div className="score">Skor {g.score}{g.combo >= 3 && <span className="cbadge"> 🔥x{mult}</span>}</div>
        <div className="hearts" aria-label={`Nyawa ${g.lives}`}>
          {Array.from({ length: Math.max(3, g.lives) }, (_, i) => <span key={i}>{i < g.lives ? '❤️' : '🖤'}</span>)}
        </div>
      </div>
      <div className="gsub">
        <span>Level {g.level}{L && ` · 🎯 ${g.correct}/${L.goal}`}</span>
        <div className="tbar" role="progressbar" aria-label="Sisa waktu" aria-valuemin={0} aria-valuemax={seconds} aria-valuenow={Math.ceil(g.timeLeft)}>
          <i className={g.timeLeft < 10 ? 'low' : ''} style={{ width: `${(g.timeLeft / seconds) * 100}%` }} />
        </div>
        <span>{Math.ceil(g.timeLeft)}d</span>
        {panduSpeaking && <button type="button" className="btn ghost snd" onClick={() => { stopVoice(); speechHoldRef.current = 0; setPanduSpeaking(false) }} title="Lewati penjelasan Pandu">🗣️ Pandu bicara… ⏩</button>}
        <button className="btn ghost snd" onClick={() => setMuted(m => !m)} aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}>{muted ? '🔇' : '🔊'}</button>
      </div>
      <div className="ask bbask">
        <span className="aemo" aria-hidden="true">{g.emo || '🫧'}</span>
        <b>{g.word || 'Siap?'}</b>
        <span className="aprompt">{g.mode === 'first' ? 'Pecahkan huruf pertamanya!' : 'Pecahkan huruf terakhirnya!'}</span>
        {g.word && <button type="button" className="btn ghost snd" onClick={() => speak(g.prompt || (g.mode === 'first' ? promptFirst(g.word) : promptLast(g.word)), true)}>🔊 Dengar</button>}
      </div>
      <div className={`field${g.frozen > 0 ? ' frozen' : ''}`} ref={fieldRef} style={fieldStyle}>
        {g.items.map(it => {
          const wob = Math.sin(it.ph + g.t * 2) * (it.kind === 'letter' ? 12 : 6)
          return (
            <button key={it.id} className={`bub ${it.kind}`} aria-label={it.kind === 'letter' ? `Huruf ${it.ch}` : it.kind === 'bomb' ? 'Bom, jangan diketuk' : it.kind === 'ice' ? 'Es pembeku waktu' : 'Hati tambahan nyawa'}
              style={{ left: `calc(${it.x * 100}% + ${wob}px)`, top: it.y, width: it.size, height: it.size, marginLeft: -it.size / 2 }}
              onPointerDown={e => { e.preventDefault(); hit(it.id) }}
              onClick={e => { if (e.detail === 0) hit(it.id) }}>{it.ch}</button>
          )
        })}
        {sparks.map(s => <i key={s.id} className="spark" style={{ left: s.x, top: s.y, background: s.c, ['--dx' as string]: `${s.dx}px`, ['--dy' as string]: `${s.dy}px` }} />)}
        {fx.map(f => <span key={f.id} className={`fx ${f.cls}`} style={{ left: f.x, top: f.y }}>{f.t}</span>)}
        {g.flash > 0 && <div className="flash" style={{ opacity: g.flash }} />}
        {g.phase === 'intro' && <div className="bbintro" aria-live="assertive">{g.intro > 0.4 ? Math.ceil(g.intro - 0.2) : 'MULAI!'}</div>}
      </div>
      <PauseModal
        open={paused}
        title="Alphabet Bubble Pop"
        subtitle={`Level ${g.level} · Skor ${g.score} · Sisa waktu ${Math.ceil(g.timeLeft)} detik`}
        goal="Melatih ketajaman identifikasi huruf awal dan huruf akhir kosakata Indonesia secara akurat."
        onResume={() => setPaused(false)}
        onRestart={props.onAgain}
        onQuit={props.onQuit}
        muted={muted}
        onToggleMute={() => setMuted(m => !m)}
      />
    </div>
  )
}
