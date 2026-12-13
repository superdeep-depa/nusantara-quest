import { useEffect, useState } from 'react'
import type { GameProps } from './types'
import type { LevelProps } from './levels'
import { MAX_LEVEL } from './levels'
import { AUDIT_CASES, AUDIT_LEVELS, type AuditCase } from './auditData'
import './smaGames.css'
import PauseModal, { PauseButton } from './PauseModal'

function buildAudits(level?: number): AuditCase[] {
  if (!level) return AUDIT_CASES.slice(0, 5)
  const clamped = Math.min(AUDIT_CASES.length, Math.max(1, level))
  const exact = AUDIT_CASES.find(c => c.levelNo === clamped)
  return exact ? [exact] : [AUDIT_CASES[0]]
}

export default function AuditorData({
  onFinish,
  onQuit,
  onAgain,
  say,
  level,
  onLevelClear,
  onNextLevel,
}: GameProps & LevelProps) {
  const cfg = level ? AUDIT_LEVELS[Math.min(AUDIT_LEVELS.length - 1, Math.max(0, level - 1))] : undefined
  const [cases] = useState<AuditCase[]>(() => buildAudits(level))
  const [idx, setIdx] = useState(0)
  const [pickedFlaw, setPickedFlaw] = useState<string | null>(null)
  const [pickedConcl, setPickedConcl] = useState<string | null>(null)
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
      setPickedFlaw(null)
      setPickedConcl(null)
      setSubmitted(false)
      say(`Auditor Data · ${current.reportTitle}: Periksa grafik dan klaim judulnya, lalu temukan kejanggalan datanya!`)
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
        say(`Audit Level ${level} selesai dengan ${stars} bintang!`)
      } else if (failed) {
        say('Periksa kembali skala sumbu, ukuran sampel, dan total persentase pada grafik.')
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOver])

  if (isOver) {
    const coins = Math.max(8, Math.floor(score / 8))
    return (
      <div className="sma-wrap">
        <div className="sheet res sma-summary sma-pop">
          <div className="big">{isWon ? (level ? '⭐'.repeat(stars) : '📊') : '📉'}</div>
          <h2>{isWon ? (level ? `Level ${level} Audit Tuntas!` : 'Data Berhasil Diaudit!') : timeUp ? 'Waktu Audit Habis!' : 'Kesempatan Habis!'}</h2>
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

  const ready = Boolean(pickedFlaw && pickedConcl)
  const flawOk = pickedFlaw === current.flawTargetId
  const conclObj = current.conclusionOptions.find(c => c.id === pickedConcl)
  const bothOk = flawOk && Boolean(conclObj?.isCorrect)

  const handleAudit = () => {
    if (!ready || submitted) return
    setSubmitted(true)
    if (bothOk) {
      setScore(s => s + 125)
      say(`Audit akurat! (+125 poin) ${current.auditVerdict}`)
    } else if (flawOk || conclObj?.isCorrect) {
      setScore(s => s + 65)
      say(`Sebagian analisis benar (+65 poin). ${current.auditVerdict}`)
    } else {
      setLives(l => Math.max(0, l - 1))
      say('Audit belum tepat. Cek detail kejanggalan pada grafik!')
    }
  }

  return (
    <div className="sma-wrap">
      <div className="sma-topbar">
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}><button className="btn ghost sma-quit" onClick={onQuit}>‹ Keluar</button><PauseButton onClick={() => setPaused(true)} /><button type="button" className="btn ghost sma-quit" onClick={() => say(String(current.headlineClaim), true)} title="Dengarkan narasi dengan suara interaktif">🔊 Dengar</button></div>
        <div className="sma-chips">
          <span className="sma-chip brand">📊 {level ? `Lv.${level} · Auditor Data` : 'Auditor Data & Infografis'}</span>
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
          <span className="sma-badge">LAPORAN STATISTIK</span>
          <h3>{current.reportTitle}</h3>
          <p className="sma-headline">{current.headlineClaim}</p>
        </div>

        {/* Visualisasi Grafik Interaktif */}
        <div className="sma-chart-box">
          <div className="sma-chart-meta">
            <span>Skala Sumbu Y: <b>{current.yAxisStart} – {current.yAxisMax}</b></span>
            <span>{current.sourceNote}</span>
          </div>
          <div className="sma-bars">
            {current.bars.map(bar => {
              const span = Math.max(1, current.yAxisMax - current.yAxisStart)
              const pct = Math.min(100, Math.max(12, Math.round(((bar.value - current.yAxisStart) / span) * 100)))
              return (
                <div key={bar.id} className="sma-bar-col">
                  <span className="sma-bar-val">{bar.displayValue}</span>
                  <div className="sma-bar-track">
                    <div className="sma-bar-fill" style={{ height: `${pct}%` }} />
                  </div>
                  <span className="sma-bar-lbl">{bar.label}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Langkah 1: Pilih Titik Kejanggalan */}
        <div className="sma-stage-block">
          <div className="sma-stage-title">1. Tentukan Kejanggalan Utama pada Grafik/Survei:</div>
          <div className="sma-card-grid">
            {current.flawTargets.map(ft => {
              const isSel = pickedFlaw === ft.id
              let cls = ''
              if (submitted) {
                if (ft.id === current.flawTargetId) cls = 'ok'
                else if (isSel) cls = 'bad'
              } else if (isSel) {
                cls = 'selected'
              }
              return (
                <button
                  key={ft.id}
                  type="button"
                  disabled={submitted}
                  onClick={() => setPickedFlaw(ft.id)}
                  className={`sma-arg-card ${cls}`}
                >
                  <span className="sma-arg-tag">{ft.label}</span>
                  {submitted && <small>{ft.detail}</small>}
                </button>
              )
            })}
          </div>
        </div>

        {/* Langkah 2: Pilih Interpretasi Data Akurat */}
        <div className="sma-stage-block">
          <div className="sma-stage-title">2. Pilih Kesimpulan Pembacaan Data yang Valid:</div>
          <div className="sma-card-grid">
            {current.conclusionOptions.map(co => {
              const isSel = pickedConcl === co.id
              let cls = ''
              if (submitted) {
                if (co.isCorrect) cls = 'ok'
                else if (isSel) cls = 'bad'
              } else if (isSel) {
                cls = 'selected'
              }
              return (
                <button
                  key={co.id}
                  type="button"
                  disabled={submitted}
                  onClick={() => setPickedConcl(co.id)}
                  className={`sma-arg-card ${cls}`}
                >
                  <p>{co.text}</p>
                </button>
              )
            })}
          </div>
        </div>

        {!submitted ? (
          <button type="button" className="btn" disabled={!ready} onClick={handleAudit}>
            Sahkan Hasil Audit Data 📊
          </button>
        ) : (
          <div className={`sma-feedback sma-pop ${bothOk || flawOk || conclObj?.isCorrect ? 'ok' : 'bad'}`}>
            <b>{bothOk ? '🎉 Audit Data Sempurna!' : flawOk || conclObj?.isCorrect ? '👍 Audit Cukup Baik!' : '❌ Audit Belum Tepat'}</b>
            <p>{current.auditVerdict}</p>
            <button type="button" className="btn" onClick={() => setIdx(i => i + 1)}>
              {idx + 1 < cases.length ? 'Laporan Berikutnya ▶' : 'Lihat Hasil Akhir 🏆'}
            </button>
          </div>
        )}
      </div>
      <PauseModal
        open={paused && !isOver}
        title="Auditor Data & Infografis"
        subtitle={`${level ? `Level ${level} · ` : ''}Skor ${score}`}
        goal="Membaca grafik, skala sumbu, dan sampel statistik secara kritis agar tidak terkecoh visualisasi menyesatkan."
        onResume={() => setPaused(false)}
        onRestart={onAgain}
        onQuit={onQuit}
      />
    </div>
  )
}
