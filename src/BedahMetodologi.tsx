import { useEffect, useState } from 'react'
import type { GameProps } from './types'
import type { LevelProps } from './levels'
import { MAX_LEVEL } from './levels'
import { METODOLOGI_CASES, METODOLOGI_LEVELS, type MethodCase } from './metodologiData'
import './smaGames.css'
import PauseModal, { PauseButton } from './PauseModal'

function buildMethods(level?: number): MethodCase[] {
  if (!level) return METODOLOGI_CASES.slice(0, 5)
  const clamped = Math.min(METODOLOGI_CASES.length, Math.max(1, level))
  const exact = METODOLOGI_CASES.find(c => c.levelNo === clamped)
  return exact ? [exact] : [METODOLOGI_CASES[0]]
}

export default function BedahMetodologi({
  onFinish,
  onQuit,
  onAgain,
  say,
  level,
  onLevelClear,
  onNextLevel,
}: GameProps & LevelProps) {
  const cfg = level ? METODOLOGI_LEVELS[Math.min(METODOLOGI_LEVELS.length - 1, Math.max(0, level - 1))] : undefined
  const [cases] = useState<MethodCase[]>(() => buildMethods(level))
  const [idx, setIdx] = useState(0)
  const [pickedMethod, setPickedMethod] = useState<string | null>(null)
  const [pickedInf, setPickedInf] = useState<string | null>(null)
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
      setPickedMethod(null)
      setPickedInf(null)
      setSubmitted(false)
      say(`Puncak Literasi · Bedah Metodologi: Evaluasi desain riset dan kesimpulan ilmiah pada ${current.paperTitle}.`)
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
        say(`Telaah Metodologi Level ${level} tuntas dengan ${stars} bintang!`)
      } else if (failed) {
        say('Periksa kembali variabel kontrol, cakupan sampel, dan batas inferensi ilmiah.')
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOver])

  if (isOver) {
    const coins = Math.max(10, Math.floor(score / 8))
    return (
      <div className="sma-wrap">
        <div className="sheet res sma-summary sma-pop">
          <div className="big">{isWon ? (level ? '⭐'.repeat(stars) : '🔬') : '📘'}</div>
          <h2>{isWon ? (level ? `Level ${level} Telaah Tuntas!` : 'Metodologi Terbedah!') : timeUp ? 'Waktu Habis!' : 'Kesempatan Habis!'}</h2>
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

  const ready = Boolean(pickedMethod && pickedInf)
  const mObj = current.methodOptions.find(m => m.id === pickedMethod)
  const iObj = current.inferenceOptions.find(i => i.id === pickedInf)
  const bothOk = Boolean(mObj?.isCorrect && iObj?.isCorrect)

  const handleCheck = () => {
    if (!ready || submitted) return
    setSubmitted(true)
    if (bothOk) {
      setScore(s => s + 135)
      say(`Telaah akademik tepat! (+135 poin) ${current.academicNote}`)
    } else if (mObj?.isCorrect || iObj?.isCorrect) {
      setScore(s => s + 70)
      say(`Satu komponen sudah tepat (+70 poin). ${current.academicNote}`)
    } else {
      setLives(l => Math.max(0, l - 1))
      say('Telaah metodologi belum tepat. Cermati variabel dan batas generalisasi.')
    }
  }

  return (
    <div className="sma-wrap">
      <div className="sma-topbar">
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}><button className="btn ghost sma-quit" onClick={onQuit}>‹ Keluar</button><PauseButton onClick={() => setPaused(true)} /><button type="button" className="btn ghost sma-quit" onClick={() => say(String(current.paperTitle), true)} title="Dengarkan narasi dengan suara interaktif">🔊 Dengar</button></div>
        <div className="sma-chips">
          <span className="sma-chip brand">🔬 {level ? `Lv.${level} · Metodologi` : 'Bedah Metodologi'}</span>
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
          <span className="sma-badge">{current.domain}</span>
          <h3>{current.paperTitle}</h3>
        </div>

        <div className="sma-opp-box" style={{ borderLeftColor: '#0f766e', background: '#f0fdfa' }}>
          <div className="sma-opp-head">
            <b>📄 Ringkasan Abstrak & Desain Riset</b>
          </div>
          <p>{current.abstractSnippet}</p>
        </div>

        <div className="sma-stage-block">
          <div className="sma-stage-title">1. Identifikasi Aspek Metodologis Kritis:</div>
          <div className="sma-card-grid">
            {current.methodOptions.map(opt => {
              const isSel = pickedMethod === opt.id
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
                  onClick={() => setPickedMethod(opt.id)}
                  className={`sma-arg-card ${cls}`}
                >
                  <span className="sma-arg-tag">{opt.label}</span>
                  <p>{opt.desc}</p>
                </button>
              )
            })}
          </div>
        </div>

        <div className="sma-stage-block">
          <div className="sma-stage-title">2. Pilih Inferensi Ilmiah yang Proporsional:</div>
          <div className="sma-card-grid">
            {current.inferenceOptions.map(opt => {
              const isSel = pickedInf === opt.id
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
                  onClick={() => setPickedInf(opt.id)}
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
            Sahkan Telaah Metodologi 🔬
          </button>
        ) : (
          <div className={`sma-feedback sma-pop ${bothOk || mObj?.isCorrect || iObj?.isCorrect ? 'ok' : 'bad'}`}>
            <b>{bothOk ? '🎉 Telaah Metodologi Akurat!' : mObj?.isCorrect || iObj?.isCorrect ? '👍 Sebagian Tepat!' : '❌ Perlu Evaluasi Ulang'}</b>
            <p>{current.academicNote}</p>
            <button type="button" className="btn" onClick={() => setIdx(i => i + 1)}>
              {idx + 1 < cases.length ? 'Studi Berikutnya ▶' : 'Lihat Hasil Akhir 🏆'}
            </button>
          </div>
        )}
      </div>
      <PauseModal
        open={paused && !isOver}
        title="Bedah Metodologi Riset"
        subtitle={`${level ? `Level ${level} · ` : ''}Skor ${score}`}
        goal="Mengevaluasi desain penelitian, variabel perancu, representativitas sampel, dan batas inferensi ilmiah."
        onResume={() => setPaused(false)}
        onRestart={onAgain}
        onQuit={onQuit}
      />
    </div>
  )
}
