import { useEffect, useState } from 'react'
import type { GameProps } from './types'
import type { LevelProps } from './levels'
import { MAX_LEVEL } from './levels'
import { SESAT_CASES, SESAT_LEVELS, type FallacyCase } from './sesatData'
import './smaGames.css'
import PauseModal, { PauseButton } from './PauseModal'

function buildCases(level?: number): FallacyCase[] {
  if (!level) return SESAT_CASES.slice(0, 5)
  const clamped = Math.min(SESAT_CASES.length, Math.max(1, level))
  const exact = SESAT_CASES.find(c => c.levelNo === clamped)
  return exact ? [exact] : [SESAT_CASES[0]]
}

export default function PemburuSesatPikir({
  onFinish,
  onQuit,
  onAgain,
  say,
  level,
  onLevelClear,
  onNextLevel,
}: GameProps & LevelProps) {
  const cfg = level ? SESAT_LEVELS[Math.min(SESAT_LEVELS.length - 1, Math.max(0, level - 1))] : undefined
  const [cases] = useState<FallacyCase[]>(() => buildCases(level))
  const [idx, setIdx] = useState(0)
  const [pickedSeg, setPickedSeg] = useState<string | null>(null)
  const [pickedFallacy, setPickedFallacy] = useState<string | null>(null)
  const [pickedRev, setPickedRev] = useState<string | null>(null)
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
      setPickedSeg(null)
      setPickedFallacy(null)
      setPickedRev(null)
      setSubmitted(false)
      say(`Pemburu Sesat Pikir · ${current.contextTitle}: Sorot bagian kalimat bermasalah, tentukan jenis sesat pikirnya, lalu pilih revisi sehat!`)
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
      const coins = Math.max(8, Math.floor(score / 8))
      onFinish(score, coins)
      if (isWon && level) {
        onLevelClear?.(stars)
        say(`Hebat! Level ${level} Pemburu Sesat Pikir selesai dengan ${stars} bintang!`)
      } else if (failed) {
        say('Coba periksa kembali bagian kalimat yang mengandung lompatan logika.')
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOver])

  if (isOver) {
    const coins = Math.max(8, Math.floor(score / 8))
    return (
      <div className="sma-wrap">
        <div className="sheet res sma-summary sma-pop">
          <div className="big">{isWon ? (level ? '⭐'.repeat(stars) : '🧠') : '🔎'}</div>
          <h2>{isWon ? (level ? `Level ${level} Tuntas!` : 'Sesat Pikir Terbongkar!') : timeUp ? 'Waktu Habis!' : 'Kesempatan Habis!'}</h2>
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

  const ready = Boolean(pickedSeg && pickedFallacy && pickedRev)
  const segObj = current.segments.find(s => s.id === pickedSeg)
  const falObj = current.fallacyOptions.find(f => f.id === pickedFallacy)
  const revObj = current.revisionOptions.find(r => r.id === pickedRev)

  const correctCount = [segObj?.isFallacy, falObj?.isCorrect, revObj?.isCorrect].filter(Boolean).length

  const handleCheck = () => {
    if (!ready || submitted) return
    setSubmitted(true)
    if (correctCount >= 2) {
      const pts = correctCount === 3 ? 130 : 85
      setScore(s => s + pts)
      say(`Analisis tajam! (+${pts} poin) ${current.summaryNote}`)
    } else {
      setLives(l => Math.max(0, l - 1))
      say('Identifikasi sesat pikir belum tepat. Perhatikan sorotan dan penjelasan tiap langkah!')
    }
  }

  return (
    <div className="sma-wrap">
      <div className="sma-topbar">
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}><button className="btn ghost sma-quit" onClick={onQuit}>‹ Keluar</button><PauseButton onClick={() => setPaused(true)} /><button type="button" className="btn ghost sma-quit" onClick={() => say(String(current.contextTitle), true)} title="Dengarkan narasi dengan suara interaktif">🔊 Dengar</button></div>
        <div className="sma-chips">
          <span className="sma-chip brand">🧠 {level ? `Lv.${level} · Sesat Pikir` : 'Pemburu Sesat Pikir'}</span>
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
          <span className="sma-badge">{current.platform}</span>
          <h3>{current.contextTitle}</h3>
          <small>Penulis Opini: <b>{current.speaker}</b></small>
        </div>

        {/* Langkah 1: Sorot Kalimat Bermasalah */}
        <div className="sma-stage-block">
          <div className="sma-stage-title">1. Ketuk Bagian Kalimat yang Mengandung Sesat Pikir:</div>
          <div className="sma-quote-box">
            {current.segments.map(seg => {
              const isSel = pickedSeg === seg.id
              let cls = ''
              if (submitted) {
                if (seg.isFallacy) cls = 'ok'
                else if (isSel) cls = 'bad'
              } else if (isSel) {
                cls = 'selected'
              }
              return (
                <button
                  key={seg.id}
                  type="button"
                  disabled={submitted}
                  onClick={() => setPickedSeg(seg.id)}
                  className={`sma-seg-btn ${cls}`}
                >
                  {seg.text}
                </button>
              )
            })}
          </div>
        </div>

        {/* Langkah 2: Pilih Jenis Sesat Pikir */}
        <div className="sma-stage-block">
          <div className="sma-stage-title">2. Tentukan Jenis Sesat Pikir (Logical Fallacy):</div>
          <div className="sma-card-grid">
            {current.fallacyOptions.map(opt => {
              const isSel = pickedFallacy === opt.id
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
                  onClick={() => setPickedFallacy(opt.id)}
                  className={`sma-arg-card ${cls}`}
                >
                  <span className="sma-arg-tag">{opt.name}</span>
                  <p>{opt.desc}</p>
                </button>
              )
            })}
          </div>
        </div>

        {/* Langkah 3: Pilih Revisi Argumen Sehat */}
        <div className="sma-stage-block">
          <div className="sma-stage-title">3. Pilih Kalimat Revisi Argumen yang Objektif:</div>
          <div className="sma-card-grid">
            {current.revisionOptions.map(rev => {
              const isSel = pickedRev === rev.id
              let cls = ''
              if (submitted) {
                if (rev.isCorrect) cls = 'ok'
                else if (isSel) cls = 'bad'
              } else if (isSel) {
                cls = 'selected'
              }
              return (
                <button
                  key={rev.id}
                  type="button"
                  disabled={submitted}
                  onClick={() => setPickedRev(rev.id)}
                  className={`sma-arg-card ${cls}`}
                >
                  <p>{rev.text}</p>
                </button>
              )
            })}
          </div>
        </div>

        {!submitted ? (
          <button type="button" className="btn" disabled={!ready} onClick={handleCheck}>
            Verifikasi Analisis Logika 🧠
          </button>
        ) : (
          <div className={`sma-feedback sma-pop ${correctCount >= 2 ? 'ok' : 'bad'}`}>
            <b>{correctCount >= 2 ? `🎉 Analisis Tepat (${correctCount}/3 Komponen Benar)` : '❌ Perlu Ketelitian Lagi'}</b>
            <p>{current.summaryNote}</p>
            <button type="button" className="btn" onClick={() => setIdx(i => i + 1)}>
              {idx + 1 < cases.length ? 'Kasus Berikutnya ▶' : 'Lihat Hasil Akhir 🏆'}
            </button>
          </div>
        )}
      </div>
      <PauseModal
        open={paused && !isOver}
        title="Pemburu Sesat Pikir"
        subtitle={`${level ? `Level ${level} · ` : ''}Skor ${score}`}
        goal="Mendeteksi cacat logika (logical fallacy) dalam opini publik dan merumuskan pernyataan yang objektif."
        onResume={() => setPaused(false)}
        onRestart={onAgain}
        onQuit={onQuit}
      />
    </div>
  )
}
