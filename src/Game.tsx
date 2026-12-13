import { useEffect, useRef, useState } from 'react'
import { WORDS } from './data'
import PauseModal, { PauseButton } from './PauseModal'

type Bub = { id: number; l: string; x: number; y: number; s: number; st?: 'ok' | 'bad'; done?: boolean }
const shuffle = <T,>(a: T[]) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const TOTAL = 8

export default function Game({ onFinish, onQuit, onAgain, say }: { onFinish: (xp: number, coins: number) => void; onQuit: () => void; onAgain: () => void; say: (t: string) => void }) {
  const field = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)
  pausedRef.current = paused
  const g = useRef({ round: 0, score: 0, hearts: 3, streak: 0, speed: 55, words: shuffle([...WORDS]), bubs: [] as Bub[], over: false, ans: '', word: ['', ''] as [string, string], saved: false })
  const [, tick] = useState(0)

  const next = () => {
    const s = g.current
    if (s.round >= TOTAL || s.hearts <= 0) { s.over = true; return }
    s.word = s.words[s.round]; s.ans = s.word[1][0]; s.round++
    const h = field.current?.clientHeight || 500, w = field.current?.clientWidth || 360
    const others = shuffle('ABDIKMNPRSTU'.split('').filter(l => l !== s.ans)).slice(0, 4)
    s.bubs = shuffle([s.ans, ...others]).map((l, i) => ({ id: Math.random(), l, x: ((w - 90) * (i + 0.15 + Math.random() * 0.7)) / 5, y: h + i * 70, s: s.speed * (0.85 + Math.random() * 0.4) }))
    say(`Cari huruf pertama dari ${s.word[1]}!`)
  }
  const miss = () => { const s = g.current; s.streak = 0; s.hearts--; s.speed = Math.max(40, s.speed - 10); say('Tidak apa-apa, ayo coba lagi!') }
  const pick = (b: Bub) => {
    const s = g.current; if (s.over || b.done || pausedRef.current) return; b.done = true
    if (b.l === s.ans) {
      b.st = 'ok'; s.streak++; s.score += 10 + Math.min(s.streak, 5) * 2
      if (s.streak >= 3) s.speed = Math.min(110, s.speed + 8)
      say('Betul! Hebat!'); setTimeout(() => { if (!pausedRef.current) { next(); tick(n => n + 1) } }, 350)
    } else { b.st = 'bad'; miss(); if (s.hearts <= 0) setTimeout(() => { s.over = true; tick(n => n + 1) }, 350) }
    tick(n => n + 1)
  }
  useEffect(() => {
    next(); let last = performance.now(), raf = 0
    const loop = (now: number) => {
      const s = g.current, dt = Math.min(0.05, (now - last) / 1000); last = now
      if (!s.over && !pausedRef.current) {
        let lost = false
        s.bubs.forEach(b => { if (b.done) return; b.y -= b.s * dt; if (b.y < -90) { b.done = true; if (b.l === s.ans) lost = true } })
        if (lost) { miss(); if (s.hearts <= 0) s.over = true; else next() }
      }
      if (s.over && !s.saved) { s.saved = true; onFinish(s.score, Math.floor(s.score / 5)) }
      tick(n => n + 1); raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !g.current.over) setPaused(p => !p)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const s = g.current
  return (
    <div className="game">
      <div className="gtop">
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <button className="btn ghost" onClick={onQuit}>‹ Keluar</button>
          {!s.over && <PauseButton onClick={() => setPaused(true)} />}
        </div>
        <span className="score">Skor {s.score}</span>
        <span className="score">{s.hearts > 0 ? '❤️'.repeat(s.hearts) : '💔'}</span>
      </div>
      {!s.over && <div className="ask">{s.word[0]}<b>{s.word[1]}</b>Pecahkan huruf pertamanya!</div>}
      <div ref={field} className="field">
        {!s.over && s.bubs.filter(b => b.y > -90).map(b => (
          <button key={b.id} className={'bub ' + (b.st || '')} style={{ left: b.x, top: b.y }} aria-label={'Huruf ' + b.l} onClick={() => pick(b)}>{b.l}</button>
        ))}
        {s.over && (
          <div className="sheet res">
            <div className="big">{s.hearts > 0 ? '🎉' : '💪'}</div>
            <h2>{s.hearts > 0 ? 'Hebat sekali!' : 'Ayo coba lagi!'}</h2>
            <p>Skor {s.score} · +{s.score} XP · +{Math.floor(s.score / 5)} 🪙</p>
            <button className="btn" onClick={onAgain}>Main lagi</button> <button className="btn ghost" onClick={onQuit}>Kembali ke peta</button>
          </div>
        )}
      </div>
      <PauseModal
        open={paused && !s.over}
        title="Alphabet Bubble Pop"
        subtitle={`Ronde ${Math.min(s.round, TOTAL)} dari ${TOTAL} · Skor ${s.score}`}
        goal="Mengenali bunyi dan huruf awal kata bahasa Indonesia melalui reaksi cepat dan fokus visual."
        onResume={() => setPaused(false)}
        onRestart={onAgain}
        onQuit={onQuit}
      />
    </div>
  )
}
