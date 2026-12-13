import { useEffect, useState } from 'react'
import type { GameProps } from './types'
import type { LevelProps } from './levels'
import { MAX_LEVEL } from './levels'
import { PARLEMEN_DEBATES, PARLEMEN_LEVELS, type ParlemenDebate } from './parlemenData'
import './smaGames.css'
import PauseModal, { PauseButton } from './PauseModal'

function buildDebates(level?: number): ParlemenDebate[] {
  if (!level) return PARLEMEN_DEBATES.slice(0, 5)
  const clamped = Math.min(PARLEMEN_DEBATES.length, Math.max(1, level))
  const exact = PARLEMEN_DEBATES.find(d => d.levelNo === clamped)
  return exact ? [exact] : [PARLEMEN_DEBATES[0]]
}

export default function SidangParlemen({
  onFinish,
  onQuit,
  onAgain,
  say,
  level,
  onLevelClear,
  onNextLevel,
}: GameProps & LevelProps) {
  const cfg = level ? PARLEMEN_LEVELS[Math.min(PARLEMEN_LEVELS.length - 1, Math.max(0, level - 1))] : undefined
  const [debates] = useState<ParlemenDebate[]>(() => buildDebates(level))
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState<{ tesis?: string; bukti?: string; sanggahan?: string }>({})
  const [showFlaw, setShowFlaw] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(cfg?.lives ?? 3)
  const [timeLeft, setTimeLeft] = useState(cfg?.seconds ?? 0)
  const [saved, setSaved] = useState(false)
  const [paused, setPaused] = useState(false)

  const current = debates[idx]
  const timeUp = Boolean(cfg?.seconds && timeLeft <= 0)
  const failed = lives <= 0 || timeUp
  const finished = idx >= debates.length
  const isOver = finished || failed
  const isWon = finished && !failed
  const stars = lives >= (cfg?.lives ?? 3) ? 3 : lives >= 2 ? 2 : 1

  useEffect(() => {
    if (!isOver && current) {
      setPicked({})
      setShowFlaw(false)
      setSubmitted(false)
      say(`Sidang Parlemen Nusantara · ${current.venue}: Pilih Tesis, Bukti, dan Sanggahan untuk mematahkan klaim ${current.opponentName}.`)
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
        say(`Sidang Parlemen Level ${level} berhasil dimenangkan dengan ${stars} bintang!`)
      } else if (failed) {
        say('Dukungan dewan juri belum cukup. Coba cek kembali kekuatan bukti dan sanggahanmu.')
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOver])

  if (isOver) {
    const coins = Math.max(10, Math.floor(score / 8))
    return (
      <div className="sma-wrap">
        <div className="sheet res sma-summary sma-pop">
          <div className="big">{isWon ? (level ? '⭐'.repeat(stars) : '⚖️') : '📜'}</div>
          <h2>{isWon ? (level ? `Level ${level} Menang Sidang!` : 'Sidang Dimenangkan!') : timeUp ? 'Waktu Sidang Habis!' : 'Dukungan Juri Kurang!'}</h2>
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

  const allSelected = Boolean(picked.tesis && picked.bukti && picked.sanggahan)
  const chosenCards = [
    current.cards.find(c => c.id === picked.tesis),
    current.cards.find(c => c.id === picked.bukti),
    current.cards.find(c => c.id === picked.sanggahan),
  ].filter((c): c is NonNullable<typeof c> => Boolean(c))

  const roundScore = chosenCards.reduce((sum, c) => sum + c.score, 0)
  const strongCount = chosenCards.filter(c => c.isStrong).length
  const jurySupport = Math.min(100, Math.round((roundScore / 120) * 100))

  const handleSubmit = () => {
    if (!allSelected || submitted) return
    setSubmitted(true)
    if (strongCount >= 2) {
      const bonus = strongCount === 3 ? 35 : 0
      setScore(s => s + roundScore + bonus)
      say(`Dukungan dewan juri ${jurySupport}%! ${current.juryVerdict}`)
    } else {
      setLives(l => Math.max(0, l - 1))
      say('Susunan argumen belum cukup kuat. Lihat alasan tiap kartu setelah sidang.')
    }
  }

  const stages: { key: 'tesis' | 'bukti' | 'sanggahan'; title: string }[] = [
    { key: 'tesis', title: '1. Pilih Tesis Utama' },
    { key: 'bukti', title: '2. Pilih Bukti Pendukung' },
    { key: 'sanggahan', title: '3. Pilih Sanggahan Logis' },
  ]

  return (
    <div className="sma-wrap">
      <div className="sma-topbar">
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}><button className="btn ghost sma-quit" onClick={onQuit}>‹ Keluar</button><PauseButton onClick={() => setPaused(true)} /><button type="button" className="btn ghost sma-quit" onClick={() => say(String(current.motion), true)} title="Dengarkan narasi dengan suara interaktif">🔊 Dengar</button></div>
        <div className="sma-chips">
          <span className="sma-chip brand">⚖️ {level ? `Lv.${level} · Sidang Parlemen` : 'Sidang Parlemen Nusantara'}</span>
          <span className="sma-chip">⭐ {score}</span>
          <span className="sma-chip">
            {'❤️'.repeat(Math.max(0, lives))}
            {'🖤'.repeat(Math.max(0, (cfg?.lives ?? 3) - lives))}
          </span>
          {cfg?.seconds ? <span className="sma-chip warn">⏱️ {timeLeft}d</span> : null}
        </div>
      </div>

      <div className="sma-card sma-slide">
        <div className="sma-chamber">
          <svg viewBox="0 0 900 190" className="sma-chamber-svg" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="hallWall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e1b4b" />
                <stop offset="100%" stopColor="#312e81" />
              </linearGradient>
              <linearGradient id="hallFloor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#92400e" />
                <stop offset="100%" stopColor="#451a03" />
              </linearGradient>
            </defs>
            <rect width="900" height="132" fill="url(#hallWall)" />
            <rect x="80" y="18" width="26" height="114" fill="#4338ca" />
            <rect x="794" y="18" width="26" height="114" fill="#4338ca" />
            <polygon points="340,26 450,10 560,26 560,115 340,115" fill="#3730a3" stroke="#f59e0b" strokeWidth="2.5" />
            <rect x="0" y="132" width="900" height="58" fill="url(#hallFloor)" />
            <rect x="330" y="96" width="240" height="44" rx="8" fill="#78350f" stroke="#f59e0b" strokeWidth="2" />
            <rect x="145" y="102" width="96" height="42" rx="6" fill="#991b1b" />
            <rect x="659" y="102" width="96" height="42" rx="6" fill="#1d4ed8" />
          </svg>
          <div className="sma-chamber-overlay">
            <span className="sma-loc-pill">🏛️ {current.venue} · {current.region}</span>
            <div className="sma-jury-meter">
              <span>Dukungan Dewan Juri: <b>{submitted ? `${jurySupport}%` : `${chosenCards.length}/3 Kartu Siap`}</b></span>
              <div className="sma-meter-track">
                <div className="sma-meter-fill" style={{ width: `${submitted ? jurySupport : Math.round((chosenCards.length / 3) * 100)}%` }} />
              </div>
            </div>
          </div>
        </div>

        <div className="sma-motion-box">
          <span className="sma-badge">MOSI SIDANG PARLEMEN</span>
          <h3>{current.motion}</h3>
        </div>

        <div className="sma-opp-box" style={{ borderLeftColor: current.opponentAccent }}>
          <div className="sma-opp-head">
            <b>🗣️ {current.opponentName}</b>
            <span>{current.opponentRole}</span>
            <button type="button" className="sma-hint-btn" onClick={() => setShowFlaw(v => !v)}>
              {showFlaw ? 'Sembunyikan Analisis' : '🔍 Analisis Titik Lemah'}
            </button>
          </div>
          <p>{current.opponentClaim}</p>
          {showFlaw && <div className="sma-flaw-note sma-pop">💡 <b>Titik Lemah:</b> {current.opponentFlaw}</div>}
        </div>

        <div className="sma-stages">
          {stages.map(st => {
            const opts = current.cards.filter(c => c.stage === st.key)
            return (
              <div key={st.key} className="sma-stage-block">
                <div className="sma-stage-title">{st.title}</div>
                <div className="sma-card-grid">
                  {opts.map(opt => {
                    const active = picked[st.key] === opt.id
                    let cls = ''
                    if (submitted) {
                      if (opt.isStrong) cls = 'ok'
                      else if (active) cls = 'bad'
                    } else if (active) {
                      cls = 'selected'
                    }
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={submitted}
                        onClick={() => setPicked(p => ({ ...p, [st.key]: opt.id }))}
                        className={`sma-arg-card ${cls}`}
                      >
                        <span className="sma-arg-tag">{opt.label}</span>
                        <p>{opt.text}</p>
                        {submitted && <small>{opt.reason}</small>}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>

        {!submitted ? (
          <button type="button" className="btn" disabled={!allSelected} onClick={handleSubmit}>
            Sampaikan Argumen ke Dewan Juri ⚖️
          </button>
        ) : (
          <div className={`sma-feedback sma-pop ${strongCount >= 2 ? 'ok' : 'bad'}`}>
            <b>{strongCount >= 2 ? `🎉 Sidang Unggul (${jurySupport}% Dukungan Juri)` : '⚠️ Argumen Belum Meyakinkan Juri'}</b>
            <p>{current.juryVerdict}</p>
            <button type="button" className="btn" onClick={() => setIdx(i => i + 1)}>
              {idx + 1 < debates.length ? 'Mosi Berikutnya ▶' : 'Lihat Hasil Sidang 🏆'}
            </button>
          </div>
        )}
      </div>
      <PauseModal
        open={paused && !isOver}
        title="Sidang Parlemen Nusantara"
        subtitle={`${level ? `Level ${level} · ` : ''}Skor ${score}`}
        goal="Menyusun argumen terstruktur (Tesis, Bukti, Sanggahan) secara logis dan beretika dalam forum musyawarah."
        onResume={() => setPaused(false)}
        onRestart={onAgain}
        onQuit={onQuit}
      />
    </div>
  )
}
