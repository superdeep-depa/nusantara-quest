import { useEffect, useState } from 'react'
import type { GameProps } from './types'
import type { LevelProps } from './levels'
import { MAX_LEVEL } from './levels'
import { BIAS_ACADEMIC_CASES, BIAS_ACADEMIC_LEVELS, type BiasAcademicCase } from './biasAcademicData'
import './smaGames.css'
import PauseModal, { PauseButton } from './PauseModal'

function buildBiasCases(level?: number): BiasAcademicCase[] {
  if (!level) return BIAS_ACADEMIC_CASES.slice(0, 5)
  const clamped = Math.min(BIAS_ACADEMIC_CASES.length, Math.max(1, level))
  const exact = BIAS_ACADEMIC_CASES.find(c => c.levelNo === clamped)
  return exact ? [exact] : [BIAS_ACADEMIC_CASES[0]]
}

export default function DetektifBiasAkademik({
  onFinish,
  onQuit,
  onAgain,
  say,
  level,
  onLevelClear,
  onNextLevel,
}: GameProps & LevelProps) {
  const cfg = level ? BIAS_ACADEMIC_LEVELS[Math.min(BIAS_ACADEMIC_LEVELS.length - 1, Math.max(0, level - 1))] : undefined
  const [cases] = useState<BiasAcademicCase[]>(() => buildBiasCases(level))
  const [idx, setIdx] = useState(0)
  const [pickedBias, setPickedBias] = useState<string | null>(null)
  const [pickedFix, setPickedFix] = useState<string | null>(null)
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
      setPickedBias(null)
      setPickedFix(null)
      setSubmitted(false)
      say(`Puncak Literasi · Bias & Sitasi Akademik: Evaluasi kutipan pada ${current.heading}.`)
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
        say(`Evaluasi Akademik Level ${level} selesai dengan ${stars} bintang!`)
      } else if (failed) {
        say('Periksa kembali objektivitas bahasa dan prinsip sitasi ilmiah.')
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOver])

  if (isOver) {
    const coins = Math.max(10, Math.floor(score / 8))
    return (
      <div className="sma-wrap">
        <div className="sheet res sma-summary sma-pop">
          <div className="big">{isWon ? (level ? '⭐'.repeat(stars) : '🎓') : '📝'}</div>
          <h2>{isWon ? (level ? `Level ${level} Evaluasi Tuntas!` : 'Bias Teridentifikasi!') : timeUp ? 'Waktu Habis!' : 'Kesempatan Habis!'}</h2>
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

  const ready = Boolean(pickedBias && pickedFix)
  const bObj = current.biasOptions.find(b => b.id === pickedBias)
  const fObj = current.fixOptions.find(f => f.id === pickedFix)
  const bothOk = Boolean(bObj?.isCorrect && fObj?.isCorrect)

  const handleCheck = () => {
    if (!ready || submitted) return
    setSubmitted(true)
    if (bothOk) {
      setScore(s => s + 135)
      say(`Evaluasi akademik tepat! (+135 poin) ${current.ethicsNote}`)
    } else if (bObj?.isCorrect || fObj?.isCorrect) {
      setScore(s => s + 70)
      say(`Sebagian evaluasi sudah tepat (+70 poin). ${current.ethicsNote}`)
    } else {
      setLives(l => Math.max(0, l - 1))
      say('Evaluasi belum tepat. Perhatikan objektivitas dan etika rujukan ilmiah.')
    }
  }

  return (
    <div className="sma-wrap">
      <div className="sma-topbar">
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}><button className="btn ghost sma-quit" onClick={onQuit}>‹ Keluar</button><PauseButton onClick={() => setPaused(true)} /><button type="button" className="btn ghost sma-quit" onClick={() => say(String(current.passage), true)} title="Dengarkan narasi dengan suara interaktif">🔊 Dengar</button></div>
        <div className="sma-chips">
          <span className="sma-chip brand">🎓 {level ? `Lv.${level} · Bias & Sitasi` : 'Bias & Sitasi Akademik'}</span>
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
          <span className="sma-badge">ETIKA & LITERASI AKADEMIK</span>
          <h3>{current.heading}</h3>
        </div>

        <div className="sma-opp-box" style={{ borderLeftColor: '#4338ca', background: '#eef2ff' }}>
          <div className="sma-opp-head"><b>📖 Cuplikan Naskah / Catatan Kajian</b></div>
          <p>{current.passage}</p>
        </div>

        <div className="sma-stage-block">
          <div className="sma-stage-title">1. Identifikasi Karakteristik Penulisan / Sitasi:</div>
          <div className="sma-card-grid">
            {current.biasOptions.map(opt => {
              const isSel = pickedBias === opt.id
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
                  onClick={() => setPickedBias(opt.id)}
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
          <div className="sma-stage-title">2. Pilih Perbaikan / Praktik Akademik yang Tepat:</div>
          <div className="sma-card-grid">
            {current.fixOptions.map(opt => {
              const isSel = pickedFix === opt.id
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
                  onClick={() => setPickedFix(opt.id)}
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
            Sahkan Evaluasi Akademik 🎓
          </button>
        ) : (
          <div className={`sma-feedback sma-pop ${bothOk || bObj?.isCorrect || fObj?.isCorrect ? 'ok' : 'bad'}`}>
            <b>{bothOk ? '🎉 Evaluasi Akademik Akurat!' : bObj?.isCorrect || fObj?.isCorrect ? '👍 Sebagian Tepat!' : '❌ Perlu Evaluasi Ulang'}</b>
            <p>{current.ethicsNote}</p>
            <button type="button" className="btn" onClick={() => setIdx(i => i + 1)}>
              {idx + 1 < cases.length ? 'Kasus Berikutnya ▶' : 'Lihat Hasil Akhir 🏆'}
            </button>
          </div>
        )}
      </div>
      <PauseModal
        open={paused && !isOver}
        title="Bias & Sitasi Akademik"
        subtitle={`${level ? `Level ${level} · ` : ''}Skor ${score}`}
        goal="Mengenali bias bahasa, menjaga objektivitas ilmiah, dan menerapkan etika rujukan akademik."
        onResume={() => setPaused(false)}
        onRestart={onAgain}
        onQuit={onQuit}
      />
    </div>
  )
}
