import { useEffect, useState } from 'react'
import type { GameProps } from './types'
import type { LevelProps } from './levels'
import { MAX_LEVEL } from './levels'
import { SINTESIS_CASES, SINTESIS_LEVELS, type SynthesisCase } from './sintesisData'
import './smaGames.css'
import PauseModal, { PauseButton } from './PauseModal'

function buildSynthesis(level?: number): SynthesisCase[] {
  if (!level) return SINTESIS_CASES.slice(0, 5)
  const clamped = Math.min(SINTESIS_CASES.length, Math.max(1, level))
  const exact = SINTESIS_CASES.find(c => c.levelNo === clamped)
  return exact ? [exact] : [SINTESIS_CASES[0]]
}

export default function SintesisSumber({
  onFinish,
  onQuit,
  onAgain,
  say,
  level,
  onLevelClear,
  onNextLevel,
}: GameProps & LevelProps) {
  const cfg = level ? SINTESIS_LEVELS[Math.min(SINTESIS_LEVELS.length - 1, Math.max(0, level - 1))] : undefined
  const [cases] = useState<SynthesisCase[]>(() => buildSynthesis(level))
  const [idx, setIdx] = useState(0)
  const [pickedRel, setPickedRel] = useState<string | null>(null)
  const [pickedSyn, setPickedSyn] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(cfg?.lives ?? 3)
  const [timeLeft, setTimeLeft] = useState(cfg?.seconds ?? 0)
  const [saved, setSaved] = useState(false)
  const [paused, setPaused] = useState(false)

  const current = cases[idx]
  const timeUp = Boolean(cfg?.seconds && timeLeft <= 0)
  const failed = lives <= 0 || timeUp
  const finished = idx >= cases.length
  const isOver = finished || failed
  const isWon = finished && !failed
  const stars = lives >= (cfg?.lives ?? 3) ? 3 : lives >= 2 ? 2 : 1

  useEffect(() => {
    if (!isOver && current) {
      setPickedRel(null)
      setPickedSyn(null)
      setSubmitted(false)
      say(`Puncak Literasi · Sintesis Sumber: Bandingkan Sumber A dan Sumber B pada ${current.topicTitle}.`)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, isOver])

  useEffect(() => {
    if (!cfg?.seconds || isOver || submitted || paused) return
    const timer = setInterval(() => setTimeLeft(t => Math.max(0, t - 1)), 1000)
    return () => clearInterval(timer)
  }, [cfg?.seconds, isOver, submitted, paused])

  useEffect(() => {
    if (isOver && !saved) {
      setSaved(true)
      const coins = Math.max(10, Math.floor(score / 8))
      onFinish(score, coins)
      if (isWon && level) {
        onLevelClear?.(stars)
        say(`Sintesis Sumber Level ${level} selesai dengan ${stars} bintang!`)
      } else if (failed) {
        say('Bandingkan kembali hubungan kedua sumber sebelum menyusun sintesis.')
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOver])

  if (isOver) {
    const coins = Math.max(10, Math.floor(score / 8))
    return (
      <div className="sma-wrap">
        <div className="sheet res sma-summary sma-pop">
          <div className="big">{isWon ? (level ? '⭐'.repeat(stars) : '📚') : '🗂️'}</div>
          <h2>{isWon ? (level ? `Level ${level} Sintesis Tuntas!` : 'Sintesis Berhasil!') : timeUp ? 'Waktu Habis!' : 'Kesempatan Habis!'}</h2>
          <p>Skor <b>{score}</b> · +{score} XP · +{coins} 🪙</p>
          <div className="lvactions">
            {isWon && level && level < MAX_LEVEL && (
              <button className="btn" onClick={onNextLevel}>Level {level + 1} ▶</button>
            )}
            <button className={isWon ? 'btn ghost' : 'btn'} onClick={onAgain}>Main Lagi</button>
            <button className="btn ghost" onClick={onQuit}>{level ? 'Pilih Level' : 'Kembali ke Peta'}</button>
          </div>
        </div>
      </div>
    )
  }

  const ready = Boolean(pickedRel && pickedSyn)
  const rObj = current.relationOptions.find(r => r.id === pickedRel)
  const sObj = current.synthesisOptions.find(s => s.id === pickedSyn)
  const bothOk = Boolean(rObj?.isCorrect && sObj?.isCorrect)

  const handleCheck = () => {
    if (!ready || submitted) return
    setSubmitted(true)
    if (bothOk) {
      setScore(s => s + 135)
      say(`Sintesis tepat! (+135 poin) ${current.synthesisNote}`)
    } else if (rObj?.isCorrect || sObj?.isCorrect) {
      setScore(s => s + 70)
      say(`Sebagian sintesis sudah sesuai (+70 poin). ${current.synthesisNote}`)
    } else {
      setLives(l => Math.max(0, l - 1))
      say('Hubungan antar-sumber belum tepat. Periksa kembali kedua kutipan.')
    }
  }

  return (
    <div className="sma-wrap">
      <div className="sma-topbar">
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}><button className="btn ghost sma-quit" onClick={onQuit}>‹ Keluar</button><PauseButton onClick={() => setPaused(true)} /><button type="button" className="btn ghost sma-quit" onClick={() => say(String(current.topicTitle), true)} title="Dengarkan narasi dengan suara interaktif">🔊 Dengar</button></div>
        <div className="sma-chips">
          <span className="sma-chip brand">📚 {level ? `Lv.${level} · Sintesis Sumber` : 'Sintesis Dua Sumber'}</span>
          <span className="sma-chip">⭐ {score}</span>
          <span className="sma-chip">
            {'❤️'.repeat(Math.max(0, lives))}
            {'🖤'.repeat(Math.max(0, (cfg?.lives ?? 3) - lives))}
          </span>
          {cfg?.seconds ? <span className="sma-chip warn">⏱️ {timeLeft}d</span> : null}
        </div>
      </div>

      <div className="sma-card sma-slide">
        <div className="sma-motion-box">
          <span className="sma-badge">KAJIAN MULTI-SUMBER</span>
          <h3>{current.topicTitle}</h3>
        </div>

        <div className="sma-card-grid">
          <div className="sma-opp-box" style={{ borderLeftColor: '#2563eb', background: '#eff6ff' }}>
            <div className="sma-opp-head"><b>{current.sourceA.label}</b></div>
            <p>{current.sourceA.excerpt}</p>
          </div>
          <div className="sma-opp-box" style={{ borderLeftColor: '#7c3aed', background: '#f5f3ff' }}>
            <div className="sma-opp-head"><b>{current.sourceB.label}</b></div>
            <p>{current.sourceB.excerpt}</p>
          </div>
        </div>

        <div className="sma-stage-block">
          <div className="sma-stage-title">1. Tentukan Hubungan Antara Sumber A dan Sumber B:</div>
          <div className="sma-card-grid">
            {current.relationOptions.map(opt => {
              const isSel = pickedRel === opt.id
              let cls = ''
              if (submitted) {
                if (opt.isCorrect) cls = 'ok'
                else if (isSel) cls = 'bad'
              } else if (isSel) {
                cls = 'selected'
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={submitted}
                  onClick={() => setPickedRel(opt.id)}
                  className={`sma-arg-card ${cls}`}
                >
                  <p>{opt.text}</p>
                </button>
              )
            })}
          </div>
        </div>

        <div className="sma-stage-block">
          <div className="sma-stage-title">2. Pilih Rumusan Sintesis yang Berimbang:</div>
          <div className="sma-card-grid">
            {current.synthesisOptions.map(opt => {
              const isSel = pickedSyn === opt.id
              let cls = ''
              if (submitted) {
                if (opt.isCorrect) cls = 'ok'
                else if (isSel) cls = 'bad'
              } else if (isSel) {
                cls = 'selected'
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={submitted}
                  onClick={() => setPickedSyn(opt.id)}
                  className={`sma-arg-card ${cls}`}
                >
                  <p>{opt.text}</p>
                </button>
              )
            })}
          </div>
        </div>

        {!submitted ? (
          <button type="button" className="btn" disabled={!ready} onClick={handleCheck}>
            Sahkan Sintesis Sumber 📚
          </button>
        ) : (
          <div className={`sma-feedback sma-pop ${bothOk || rObj?.isCorrect || sObj?.isCorrect ? 'ok' : 'bad'}`}>
            <b>{bothOk ? '🎉 Sintesis Akurat!' : rObj?.isCorrect || sObj?.isCorrect ? '👍 Sebagian Tepat!' : '❌ Sintesis Belum Tepat'}</b>
            <p>{current.synthesisNote}</p>
            <button type="button" className="btn" onClick={() => setIdx(i => i + 1)}>
              {idx + 1 < cases.length ? 'Topik Berikutnya ▶' : 'Lihat Hasil Akhir 🏆'}
            </button>
          </div>
        )}
      </div>
      <PauseModal
        open={paused && !isOver}
        title="Sintesis Dua Sumber"
        subtitle={`${level ? `Level ${level} · ` : ''}Skor ${score}`}
        goal="Membandingkan dua sumber akademik/kebijakan dan merumuskan sintesis yang adil serta komprehensif."
        onResume={() => setPaused(false)}
        onRestart={onAgain}
        onQuit={onQuit}
      />
    </div>
  )
}
