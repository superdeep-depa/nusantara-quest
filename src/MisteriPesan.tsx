import { useEffect, useMemo, useState } from 'react'
import type { GameProps } from './types'
import type { LevelProps } from './levels'
import { MAX_LEVEL } from './levels'
import { MISTERI_CASES, MISTERI_LEVELS, type MisteriCase } from './misteriData'
import LocationStage from './LocationStage'
import './misteri.css'
import PauseModal, { PauseButton } from './PauseModal'

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function buildCases(level?: number): MisteriCase[] {
  if (!level) return [...MISTERI_CASES]
  const clamped = Math.min(MISTERI_CASES.length, Math.max(1, level))
  const exact = MISTERI_CASES.find(c => c.levelNo === clamped)
  if (exact) return [exact]
  return [MISTERI_CASES[clamped - 1] || MISTERI_CASES[0]]
}

export default function MisteriPesan({
  onFinish,
  onQuit,
  onAgain,
  say,
  level,
  onLevelClear,
  onNextLevel,
}: GameProps & LevelProps) {
  const cfg = level ? MISTERI_LEVELS[Math.min(MISTERI_LEVELS.length - 1, Math.max(0, level - 1))] : undefined
  const [cases] = useState<MisteriCase[]>(() => buildCases(level))
  const [idx, setIdx] = useState(0)
  const [foundClues, setFoundClues] = useState<string[]>([])
  const [scanning, setScanning] = useState(false)
  const [activeTab, setActiveTab] = useState<'witness' | 'relation' | 'tip' | null>(null)
  const [chosenOpt, setChosenOpt] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [lives, setLives] = useState(cfg?.lives ?? 3)
  const [timeLeft, setTimeLeft] = useState(cfg?.seconds ?? 0)
  const [burstKey, setBurstKey] = useState(0)
  const [saved, setSaved] = useState(false)
  const [paused, setPaused] = useState(false)

  const current = cases[idx]
  const totalClues = useMemo(
    () => (current ? current.snippets.filter(s => Boolean(s.clue)).length : 0),
    [current]
  )

  const timeUp = Boolean(cfg?.seconds && timeLeft <= 0)
  const failed = lives <= 0 || timeUp
  const finished = idx >= cases.length
  const isOver = finished || failed
  const isWon = finished && !failed
  const stars = lives >= (cfg?.lives ?? 3) ? 3 : lives >= 2 ? 2 : 1

  useEffect(() => {
    if (!isOver && current) {
      setFoundClues([])
      setActiveTab(null)
      setChosenOpt(null)
      setScanning(true)
      const t = setTimeout(() => setScanning(false), 1100)
      say(`Kasus ${idx + 1}/${cases.length} di ${current.location}: Temukan ${totalClues} petunjuk tersirat!`)
      return () => clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, isOver])

  useEffect(() => {
    if (!cfg?.seconds || isOver || chosenOpt || paused) return
    const timer = setInterval(() => setTimeLeft(t => Math.max(0, t - 1)), 1000)
    return () => clearInterval(timer)
  }, [cfg?.seconds, isOver, chosenOpt, paused])

  useEffect(() => {
    if (isOver && !saved) {
      setSaved(true)
      const coins = Math.max(5, Math.floor(score / 8))
      onFinish(score, coins)
      if (isWon && level) {
        onLevelClear?.(stars)
        say(`Hebat! Level ${level} Misteri Pesan Tersirat selesai dengan ${stars} bintang!`)
      } else if (failed) {
        say('Petunjuk belum terhubung sempurna. Coba telusuri lagi ya!')
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOver])

  const triggerRadar = () => {
    if (scanning || isOver) return
    setScanning(true)
    setTimeout(() => setScanning(false), 1200)
    say('Radar pemindai aktif! Perhatikan bagian teks yang berdenyut.')
  }

  const pickClue = (clueId: string, label: string) => {
    if (chosenOpt || isOver || foundClues.includes(clueId)) return
    setFoundClues(prev => [...prev, clueId])
    setScore(s => s + 20)
    setBurstKey(k => k + 1)
    say(`Petunjuk ditemukan: ${label}! (+20 poin)`)
  }

  const chooseOption = (optId: string, isCorrect: boolean, feedback: string) => {
    if (chosenOpt || isOver) return
    setChosenOpt(optId)
    setActiveTab(null)
    if (isCorrect) {
      const nextStreak = streak + 1
      const gained = 65 + foundClues.length * 15 + Math.min(nextStreak, 4) * 10
      setStreak(nextStreak)
      setScore(s => s + gained)
      setBurstKey(k => k + 1)
      say(`Deduksi tepat! (+${gained} poin)`)
    } else {
      setStreak(0)
      setLives(l => Math.max(0, l - 1))
      say(feedback)
    }
  }

  const nextCase = () => setIdx(i => i + 1)

  if (isOver) {
    const coins = Math.max(5, Math.floor(score / 8))
    return (
      <div className="mp-wrap">
        <div className="sheet res mp-summary mp-pop-in">
          <div className="big mp-float">{isWon ? (level ? '⭐'.repeat(stars) : '🔮') : '🧭'}</div>
          <h2>
            {isWon
              ? level
                ? `Level ${level} Tuntas!`
                : 'Misteri Terpecahkan!'
              : timeUp
                ? 'Waktu Investigasi Habis!'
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

  const selectedOptionObj = current.options.find(o => o.id === chosenOpt)
  const discoveredObjects = current.snippets
    .map(s => s.clue)
    .filter((c): c is NonNullable<typeof c> => Boolean(c && foundClues.includes(c.id)))

  return (
    <div className="mp-wrap">
      {/* Efek Partikel Bintang saat menemukan petunjuk / menjawab benar */}
      {burstKey > 0 && (
        <div key={burstKey} className="mp-particles" aria-hidden="true">
          <span>✨</span>
          <span>🔍</span>
          <span>⭐</span>
          <span>💡</span>
          <span>✨</span>
        </div>
      )}

      {/* Top Bar */}
      <div className="mp-topbar">
        <button className="btn ghost mp-quit" onClick={onQuit}>
          ‹ Keluar
        </button>
        <div className="mp-chips">
          <span className="mp-chip title">
            🔮 {level ? `Lv.${level} · ${cfg?.title}` : 'Misteri Pesan Tersirat'}
          </span>
          <span className="mp-chip">⭐ {score}</span>
          <span className="mp-chip">🔥 {streak}x</span>
          <span className="mp-chip">
            {'❤️'.repeat(Math.max(0, lives))}
            {'🖤'.repeat(Math.max(0, (cfg?.lives ?? 3) - lives))}
          </span>
          {cfg?.seconds ? <span className="mp-chip time">⏱️ {timeLeft}d</span> : null}
        </div>
      </div>

      {/* Progress & Radar Scanner Button */}
      <div className="mp-progress">
        <span>
          Berkas <b>{idx + 1}/{cases.length}</b> · {current.location}
        </span>
        <div className="mp-progress-right">
          <span className="mp-clue-count">
            🧩 Petunjuk: <b>{foundClues.length}/{totalClues}</b>
          </span>
          <button
            type="button"
            className={`mp-radar-btn ${scanning ? 'active' : ''}`}
            onClick={triggerRadar}
          >
            <span className="mp-radar-dot" /> Pindai Teks
          </button>
        </div>
      </div>

      {/* Kartu Dokumen Misteri dengan Animasi Radar & Node Petunjuk */}
      <div key={current.id} className={`mp-card mp-slide-in ${scanning ? 'is-scanning' : ''}`}>
        <div className="mp-scan-beam" aria-hidden="true" />

        <LocationStage
          key={current.id}
          location={current.location}
          region={current.region}
          sceneId={current.sceneId}
          characters={current.characters}
          onTalk={(name, dialogue) => say(`${name} berkata: ${dialogue}`)}
        />

        <div className="mp-card-head">
          <div>
            <span className="mp-badge">{current.badge}</span>
            <h3>{current.artifactTitle}</h3>
          </div>
          <div className="mp-orb" aria-hidden="true">
            🔎
          </div>
        </div>

        <div className="mp-doc-box">
          {current.snippets.map((snip, sIdx) => {
            if (!snip.clue) return <span key={sIdx}>{snip.text}</span>
            const isFound = foundClues.includes(snip.clue.id)
            return (
              <button
                key={snip.clue.id}
                type="button"
                onClick={() => pickClue(snip.clue!.id, snip.clue!.label)}
                className={`mp-snip ${isFound ? 'found' : ''} ${scanning && !isFound ? 'pulse-hint' : ''}`}
              >
                {snip.text}
                {isFound && <span className="mp-pin">📌 {snip.clue.label}</span>}
              </button>
            )
          })}
        </div>

        {/* Papan Koneksi Petunjuk Animasi */}
        {discoveredObjects.length > 0 && (
          <div className="mp-board">
            <div className="mp-board-title">🔗 Jaringan Petunjuk Ditemukan:</div>
            <div className="mp-nodes">
              {discoveredObjects.map((d, i) => (
                <div key={d.id} className="mp-node mp-pop-in" style={{ animationDelay: `${i * 0.08}s` }}>
                  <b>{d.label}</b>
                  <small>{d.connection}</small>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Alat Bantu Investigasi */}
        <div className="mp-tools">
          <button
            type="button"
            className={`mp-tool ${activeTab === 'witness' ? 'active' : ''}`}
            onClick={() => setActiveTab(activeTab === 'witness' ? null : 'witness')}
          >
            🗣️ Keterangan Saksi ({current.witnessNotes.length})
          </button>
          <button
            type="button"
            className={`mp-tool ${activeTab === 'relation' ? 'active' : ''}`}
            onClick={() => setActiveTab(activeTab === 'relation' ? null : 'relation')}
          >
            🧭 Peta Hubungan
          </button>
          <button
            type="button"
            className={`mp-tool ${activeTab === 'tip' ? 'active' : ''}`}
            onClick={() => setActiveTab(activeTab === 'tip' ? null : 'tip')}
          >
            💡 Tips Deduksi
          </button>
        </div>

        {activeTab === 'witness' && (
          <div className="mp-drawer mp-pop-in">
            {current.witnessNotes.map((w, i) => (
              <div key={i} className="mp-witness-item">
                <b>{w.speaker}:</b> “{w.quote}”
              </div>
            ))}
          </div>
        )}

        {activeTab === 'relation' && (
          <div className="mp-drawer mp-pop-in">
            <b>🧭 Arah Hubungan Petunjuk:</b> {current.relationHint}
          </div>
        )}

        {activeTab === 'tip' && (
          <div className="mp-drawer mp-pop-in">
            <b>💡 Strategi Pandu:</b> {current.panduTip}
          </div>
        )}

        {/* Pilihan Kesimpulan Tersirat */}
        <div className="mp-q-title">Pilih Kesimpulan Tersirat yang Paling Logis:</div>
        <div className="mp-options">
          {current.options.map((opt, oIdx) => {
            const pickedThis = chosenOpt === opt.id
            let stateClass = ''
            if (chosenOpt) {
              if (opt.isCorrect) stateClass = 'correct'
              else if (pickedThis) stateClass = 'wrong'
              else stateClass = 'dim'
            }
            return (
              <button
                key={opt.id}
                type="button"
                disabled={Boolean(chosenOpt)}
                onClick={() => chooseOption(opt.id, opt.isCorrect, opt.feedback)}
                className={`mp-opt-btn ${stateClass}`}
              >
                <span className="mp-opt-num">{String.fromCharCode(65 + oIdx)}</span>
                <span>{opt.text}</span>
              </button>
            )
          })}
        </div>

        {selectedOptionObj && (
          <div className={`mp-feedback mp-pop-in ${selectedOptionObj.isCorrect ? 'ok' : 'bad'}`}>
            <b>{selectedOptionObj.isCorrect ? '🎉 Analisis Tepat!' : '❌ Kurang Tepat!'}</b>
            <p>{selectedOptionObj.feedback}</p>
            <small>{current.conclusionSummary}</small>
            <button type="button" className="btn" onClick={nextCase}>
              {idx + 1 < cases.length ? 'Berkas Berikutnya ▶' : 'Lihat Hasil Akhir 🏆'}
            </button>
          </div>
        )}
      </div>
      <PauseModal
        open={paused && !isOver}
        title="Misteri Pesan Tersirat"
        subtitle={`${level ? `Level ${level} · ` : ''}Kasus ${idx + 1}/${cases.length} · Skor ${score}`}
        goal="Melatih kemampuan inferensi bacaan dan menghubungkan petunjuk tersirat dalam teks naratif."
        onResume={() => setPaused(false)}
        onRestart={onAgain}
        onQuit={onQuit}
      />
    </div>
  )
}
