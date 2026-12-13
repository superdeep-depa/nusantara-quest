import { useEffect, useMemo, useState } from 'react'
import type { GameProps } from './types'
import type { LevelProps } from './levels'
import { MAX_LEVEL } from './levels'
import {
  SANDI_LEVELS,
  SANDI_PUZZLES,
  buildKeyTable,
  encodeWord,
  type SandiPuzzle,
} from './sandiData'
import './sandi.css'
import PauseModal, { PauseButton } from './PauseModal'

const KEYBOARD_ROWS = [
  'QWERTYUIOP'.split(''),
  'ASDFGHJKL'.split(''),
  'ZXCVBNM'.split(''),
]

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function buildPuzzles(level?: number): SandiPuzzle[] {
  if (!level) {
    return shuffle(SANDI_PUZZLES).slice(0, 5)
  }
  const cfg = SANDI_LEVELS[Math.min(SANDI_LEVELS.length - 1, Math.max(0, level - 1))]
  const pool = SANDI_PUZZLES.filter(p => cfg.tiers.includes(p.tier))
  const source = pool.length >= cfg.rounds ? pool : SANDI_PUZZLES
  const picked = shuffle(source).slice(0, cfg.rounds)
  while (picked.length < cfg.rounds) {
    const extra = shuffle(SANDI_PUZZLES.filter(p => !picked.some(x => x.id === p.id)))[0]
    if (extra) picked.push(extra)
    else break
  }
  return picked
}

function cipherLabel(p: SandiPuzzle): string {
  if (p.mode === 'caesar') return `Sandi Geser +${p.shift}`
  if (p.mode === 'atbash') return 'Sandi Cermin (A↔Z, B↔Y)'
  return 'Sandi Simbol Nusantara'
}

export default function SandiNusantara({
  onFinish,
  onQuit,
  onAgain,
  say,
  level,
  onLevelClear,
  onNextLevel,
}: GameProps & LevelProps) {
  const cfg = level ? SANDI_LEVELS[Math.min(SANDI_LEVELS.length - 1, Math.max(0, level - 1))] : undefined
  const [puzzles] = useState<SandiPuzzle[]>(() => buildPuzzles(level))
  const [round, setRound] = useState(0)
  const [guess, setGuess] = useState<string[]>([])
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(cfg?.lives ?? 3)
  const [timeLeft, setTimeLeft] = useState(cfg?.seconds ?? 0)
  const [solved, setSolved] = useState(false)
  const [wrongFlash, setWrongFlash] = useState(false)
  const [keyOpen, setKeyOpen] = useState(cfg?.showKey ?? true)
  const [saved, setSaved] = useState(false)
  const [paused, setPaused] = useState(false)

  const current = puzzles[round]
  const codedChars = useMemo(
    () => (current ? encodeWord(current.answer, current.mode, current.shift) : []),
    [current]
  )
  const keyTable = useMemo(
    () => (current ? buildKeyTable(current.mode, current.shift) : []),
    [current]
  )

  const timeUp = Boolean(cfg?.seconds && timeLeft <= 0)
  const failed = lives <= 0 || timeUp
  const finished = round >= puzzles.length
  const isOver = finished || failed
  const isWon = finished && !failed
  const stars = lives >= (cfg?.lives ?? 3) ? 3 : lives >= 2 ? 2 : 1

  useEffect(() => {
    if (!isOver && current) {
      setGuess([])
      setSolved(false)
      setWrongFlash(false)
      setKeyOpen(cfg?.showKey ?? true)
      say(
        `Ronde ${round + 1}/${puzzles.length} · ${current.region}: Pecahkan sandi ${cipherLabel(current)}!`
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, isOver])

  useEffect(() => {
    if (!cfg?.seconds || isOver || solved || paused) return
    const timer = setInterval(() => {
      setTimeLeft(t => Math.max(0, t - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [cfg?.seconds, isOver, solved, paused])

  useEffect(() => {
    if (isOver && !saved) {
      setSaved(true)
      const coins = Math.max(5, Math.floor(score / 8))
      onFinish(score, coins)
      if (isWon && level) {
        onLevelClear?.(stars)
        say(`Hebat! Level ${level} Sandi Nusantara tuntas dengan ${stars} bintang!`)
      } else if (failed) {
        say('Peti sandi belum terbuka. Cek kembali kunci sandi dan coba lagi!')
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOver])

  const checkGuess = (nextGuess: string[]) => {
    if (!current) return
    const target = current.answer.split('')
    const isMatch = target.every((ch, idx) => nextGuess[idx] === ch)
    if (isMatch) {
      const bonus = (cfg?.showKey === false ? 40 : 15) + lives * 10
      const gained = 70 + bonus
      setScore(s => s + gained)
      setSolved(true)
      say(`Sandi terpecahkan: ${current.answer}! (+${gained} poin)`)
    } else {
      setWrongFlash(true)
      setLives(l => Math.max(0, l - 1))
      say('Susunan huruf belum tepat. Coba periksa kembali kode sandinya!')
      setTimeout(() => {
        setWrongFlash(false)
        setGuess([])
      }, 650)
    }
  }

  const pushLetter = (letter: string) => {
    if (!current || solved || isOver || wrongFlash) return
    if (guess.length >= current.answer.length) return
    const next = [...guess, letter]
    setGuess(next)
    if (next.length === current.answer.length) {
      checkGuess(next)
    }
  }

  const popLetter = () => {
    if (solved || isOver || wrongFlash || guess.length === 0) return
    setGuess(g => g.slice(0, -1))
  }

  const handleNext = () => {
    setRound(r => r + 1)
  }

  if (isOver) {
    const coins = Math.max(5, Math.floor(score / 8))
    return (
      <div className="sn-wrap">
        <div className="sheet res sn-summary">
          <div className="big">{isWon ? (level ? '⭐'.repeat(stars) : '🗝️') : '🧭'}</div>
          <h2>
            {isWon
              ? level
                ? `Level ${level} Selesai!`
                : 'Ekspedisi Sandi Selesai!'
              : timeUp
                ? 'Waktu Sandi Habis!'
                : 'Kesempatan Habis!'}
          </h2>
          <p>
            Skor <b>{score}</b> · +{score} XP · +{coins} 🪙
          </p>
          <div className="lvactions">
            {isWon && level && level < MAX_LEVEL && (
              <button className="btn" onClick={onNextLevel}>
                Level {level + 1} ▶
              </button>
            )}
            <button className={isWon ? 'btn ghost' : 'btn'} onClick={onAgain}>
              Main Lagi
            </button>
            <button className="btn ghost" onClick={onQuit}>
              {level ? 'Pilih Level' : 'Kembali ke Peta'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="sn-wrap">
      <div className="sn-topbar">
        <button className="btn ghost sn-quit" onClick={onQuit}>
          ‹ Keluar
        </button>
        <div className="sn-chips">
          <span className="sn-chip mode">
            🗝️ {level ? `Lv.${level} · ${cfg?.title}` : 'Sandi Nusantara'}
          </span>
          <span className="sn-chip">⭐ {score}</span>
          <span className="sn-chip">
            Ronde {round + 1}/{puzzles.length}
          </span>
          <span className="sn-chip">{'❤️'.repeat(Math.max(0, lives))}</span>
          {cfg?.seconds ? <span className="sn-chip time">⏱️ {timeLeft}d</span> : null}
        </div>
      </div>

      <div className="sn-card">
        <div className="sn-meta">
          <span className="sn-badge">🗺️ {current.region}</span>
          <span className="sn-badge type">{cipherLabel(current)}</span>
          <button
            type="button"
            className="sn-key-toggle"
            onClick={() => setKeyOpen(o => !o)}
          >
            {keyOpen ? '🙈 Sembunyikan Kunci' : '🔑 Lihat Kunci Sandi'}
          </button>
        </div>

        <div className="sn-story">
          <b>{current.artifact}:</b> {current.clueStory}
        </div>

        {/* Tampilan Kode Tersandi & Kotak Jawaban */}
        <div className="sn-cipher-board">
          <div className="sn-label">Pesan Tersandi ({current.answer.length} Huruf):</div>
          <div className="sn-slots">
            {codedChars.map((codeCh, idx) => {
              const userCh = guess[idx] || ''
              return (
                <div
                  key={idx}
                  className={`sn-slot ${solved ? 'ok' : wrongFlash ? 'bad' : userCh ? 'filled' : ''}`}
                >
                  <span className="sn-code">{codeCh}</span>
                  <span className="sn-plain">{userCh || '?'}</span>
                </div>
              )
            })}
          </div>
        </div>

        {solved && (
          <div className="sn-solved-box">
            <b>🎉 Terbuka: {current.answer}</b>
            <p>{current.culturalNote}</p>
            <button type="button" className="btn" onClick={handleNext}>
              {round + 1 < puzzles.length ? 'Sandi Berikutnya ▶' : 'Selesaikan Ekspedisi 🏆'}
            </button>
          </div>
        )}

        {/* Tabel Kunci Sandi */}
        {keyOpen && !solved && (
          <div className="sn-key-table" aria-label="Tabel kunci sandi">
            {keyTable.map(item => (
              <div key={item.plain} className="sn-key-cell">
                <span>{item.coded}</span>
                <b>{item.plain}</b>
              </div>
            ))}
          </div>
        )}

        {/* Papan Huruf */}
        {!solved && (
          <div className="sn-keyboard">
            {KEYBOARD_ROWS.map((row, rIdx) => (
              <div key={rIdx} className="sn-kb-row">
                {row.map(ch => (
                  <button
                    key={ch}
                    type="button"
                    className="sn-key-btn"
                    onClick={() => pushLetter(ch)}
                  >
                    {ch}
                  </button>
                ))}
                {rIdx === 2 && (
                  <button type="button" className="sn-key-btn back" onClick={popLetter}>
                    ⌫
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <PauseModal
        open={paused && !isOver}
        title="Sandi Nusantara"
        subtitle={`${level ? `Level ${level} · ` : ''}Ronde ${round + 1}/${puzzles.length} · Skor ${score}`}
        goal="Mengenali pola sandi bahasa dan wawasan budaya berbagai daerah di Nusantara."
        onResume={() => setPaused(false)}
        onRestart={onAgain}
        onQuit={onQuit}
      />
    </div>
  )
}
