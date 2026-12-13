import { useEffect, useMemo, useState } from 'react'
import type { GameProps } from './types'
import type { LevelProps } from './levels'
import { MAX_LEVEL } from './levels'
import { HOAX_CASES, HOAX_LEVELS, type HoaxCase, type VerdictType } from './hoaxData'
import './hoax.css'
import PauseModal, { PauseButton } from './PauseModal'

const RANKS = [
  { min: 0, title: 'Pemula Medsos', icon: '📱' },
  { min: 150, title: 'Detektif Siber', icon: '🔍' },
  { min: 350, title: 'Analis Fakta', icon: '🛡️' },
  { min: 600, title: 'Master Pemburu Hoaks', icon: '👑' },
]

function getRank(xp: number) {
  let current = RANKS[0]
  for (const r of RANKS) {
    if (xp >= r.min) current = r
  }
  return current
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function buildCasesForLevel(level?: number): HoaxCase[] {
  if (!level) {
    const facts = shuffle(HOAX_CASES.filter(c => c.verdict === 'FAKTA')).slice(0, 2)
    const opinions = shuffle(HOAX_CASES.filter(c => c.verdict === 'OPINI')).slice(0, 2)
    const hoaxes = shuffle(HOAX_CASES.filter(c => c.verdict === 'HOAKS')).slice(0, 2)
    return shuffle([...facts, ...opinions, ...hoaxes])
  }
  const cfg = HOAX_LEVELS[Math.min(HOAX_LEVELS.length - 1, Math.max(0, level - 1))]
  const pool = HOAX_CASES.filter(c => cfg.tiers.includes(c.tier))
  const sourcePool = pool.length >= cfg.casesCount ? pool : HOAX_CASES

  const byType: Record<VerdictType, HoaxCase[]> = {
    FAKTA: shuffle(sourcePool.filter(c => c.verdict === 'FAKTA')),
    OPINI: shuffle(sourcePool.filter(c => c.verdict === 'OPINI')),
    HOAKS: shuffle(sourcePool.filter(c => c.verdict === 'HOAKS')),
  }
  const picked: HoaxCase[] = []
  const order: VerdictType[] = shuffle(['FAKTA', 'OPINI', 'HOAKS'])
  let idx = 0
  while (picked.length < cfg.casesCount) {
    const t = order[idx % 3]
    const nextItem = byType[t].pop() || shuffle(HOAX_CASES.filter(c => c.verdict === t && !picked.some(p => p.id === c.id)))[0]
    if (nextItem && !picked.some(p => p.id === nextItem.id)) {
      picked.push(nextItem)
    } else {
      const fallback = shuffle(HOAX_CASES.filter(c => !picked.some(p => p.id === c.id)))[0]
      if (fallback) picked.push(fallback)
      else break
    }
    idx++
  }
  return shuffle(picked)
}

export default function HoaxHunter({
  onFinish,
  onQuit,
  onAgain,
  say,
  level,
  onLevelClear,
  onNextLevel,
}: GameProps & LevelProps) {
  const cfg = level ? HOAX_LEVELS[Math.min(HOAX_LEVELS.length - 1, Math.max(0, level - 1))] : undefined
  const [cases] = useState<HoaxCase[]>(() => buildCasesForLevel(level))
  const [caseIdx, setCaseIdx] = useState(0)
  const [foundClues, setFoundClues] = useState<string[]>([])
  const [activeTool, setActiveTool] = useState<'source' | 'comments' | 'tip' | null>(null)
  const [selectedVerdict, setSelectedVerdict] = useState<VerdictType | null>(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [lives, setLives] = useState(cfg?.lives ?? 3)
  const [correctCount, setCorrectCount] = useState(0)
  const [timeLeft, setTimeLeft] = useState(cfg?.seconds ?? 0)
  const [saved, setSaved] = useState(false)
  const [paused, setPaused] = useState(false)

  const currentCase = cases[caseIdx]
  const totalCluesInCase = useMemo(
    () => (currentCase ? currentCase.segments.filter(s => Boolean(s.clue)).length : 0),
    [currentCase]
  )

  const timeUp = Boolean(cfg?.seconds && timeLeft <= 0)
  const failed = lives <= 0 || timeUp
  const finishedAll = caseIdx >= cases.length
  const isOver = finishedAll || failed
  const isWon = finishedAll && !failed

  const rank = getRank(score)
  const stars = lives >= (cfg?.lives ?? 3) ? 3 : lives >= 2 ? 2 : 1

  useEffect(() => {
    if (!isOver && currentCase) {
      say(
        level
          ? `Level ${level} · Kasus ${caseIdx + 1}/${cases.length}: Periksa postingan ini dan temukan petunjuknya!`
          : `Kasus ${caseIdx + 1}/${cases.length}: Klik teks mencurigakan lalu tentukan Fakta, Opini, atau Hoaks!`
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseIdx, isOver])

  useEffect(() => {
    if (!cfg?.seconds || isOver || selectedVerdict) return
    const timer = setInterval(() => {
      setTimeLeft(t => Math.max(0, t - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [cfg?.seconds, isOver, selectedVerdict])

  useEffect(() => {
    if (isOver && !saved) {
      setSaved(true)
      const coins = Math.max(5, Math.floor(score / 8))
      onFinish(score, coins)
      if (isWon && level) {
        onLevelClear?.(stars)
        say(`Luar biasa! Level ${level} tuntas dengan ${stars} bintang!`)
      } else if (failed) {
        say('Jangan menyerah! Cermati sumber dan petunjuk di postingan, lalu coba lagi.')
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOver])

  const toggleClue = (clueId: string, label: string) => {
    if (selectedVerdict || isOver) return
    if (foundClues.includes(clueId)) return
    const next = [...foundClues, clueId]
    setFoundClues(next)
    setScore(s => s + 15)
    say(`Petunjuk ditemukan: ${label}! (+15 poin)`)
  }

  const handleVerdict = (choice: VerdictType) => {
    if (!currentCase || selectedVerdict || isOver) return
    setSelectedVerdict(choice)
    setActiveTool(null)
    const isCorrect = choice === currentCase.verdict
    if (isCorrect) {
      const nextStreak = streak + 1
      const clueBonus = foundClues.length * 10
      const streakBonus = Math.min(nextStreak, 4) * 15
      const gained = 60 + clueBonus + streakBonus
      setStreak(nextStreak)
      setCorrectCount(c => c + 1)
      setScore(s => s + gained)
      say(`Tepat sekali! Ini adalah ${currentCase.verdict}. (+${gained} poin)`)
    } else {
      setStreak(0)
      setLives(l => Math.max(0, l - 1))
      say(`Kurang tepat! Jawaban yang benar adalah ${currentCase.verdict}.`)
    }
  }

  const nextCase = () => {
    setSelectedVerdict(null)
    setFoundClues([])
    setActiveTool(null)
    setCaseIdx(i => i + 1)
  }

  if (isOver) {
    const accuracy = cases.length > 0 ? Math.round((correctCount / cases.length) * 100) : 0
    const earnedCoins = Math.max(5, Math.floor(score / 8))
    return (
      <div className="hh-wrap">
        <div className="sheet res hh-summary">
          <div className="big">{isWon ? (level ? '⭐'.repeat(stars) : '🕵️‍♂️') : '💪'}</div>
          <h2>
            {isWon
              ? level
                ? `Level ${level} Selesai!`
                : 'Investigasi Selesai!'
              : timeUp
                ? 'Waktu Investigasi Habis!'
                : 'Nyawa Detektif Habis!'}
          </h2>
          <div className="hh-rank-badge">
            <span>{rank.icon}</span> Pangkat: <b>{rank.title}</b>
          </div>
          <div className="hh-stats-grid">
            <div>
              <small>Skor Akhir</small>
              <b>{score}</b>
            </div>
            <div>
              <small>Akurasi</small>
              <b>{accuracy}%</b>
            </div>
            <div>
              <small>Hadiah</small>
              <b>+{score} XP · +{earnedCoins} 🪙</b>
            </div>
          </div>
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

  const lastDiscoveredClue = currentCase.segments
    .map(s => s.clue)
    .filter((c): c is NonNullable<typeof c> => Boolean(c && foundClues.includes(c.id)))
    .slice(-1)[0]

  return (
    <div className="hh-wrap">
      <div className="hh-topbar">
        <button className="btn ghost hh-quit" onClick={onQuit}>
          ‹ Keluar
        </button>
        <div className="hh-status">
          <span className="hh-chip rank">
            {rank.icon} {level ? `Lv.${level} · ${cfg?.title}` : rank.title}
          </span>
          <span className="hh-chip">⭐ {score} XP</span>
          <span className="hh-chip">🔥 {streak}x</span>
          <span className="hh-chip">
            {'❤️'.repeat(Math.max(0, lives))}
            {'🖤'.repeat(Math.max(0, (cfg?.lives ?? 3) - lives))}
          </span>
          {cfg?.seconds ? <span className="hh-chip time">⏱️ {timeLeft}d</span> : null}
        </div>
      </div>

      <div className="hh-progress-bar">
        <span>
          Kasus <b>{caseIdx + 1}</b> dari <b>{cases.length}</b>
        </span>
        <span className="hh-clue-pill">
          🔎 Petunjuk ditemukan: <b>{foundClues.length}/{totalCluesInCase}</b>
        </span>
      </div>

      <div className="hh-feed-card">
        <div className="hh-post-head">
          <div className="hh-avatar" aria-hidden="true">
            {currentCase.author.slice(0, 1)}
          </div>
          <div className="hh-author-info">
            <div className="hh-author-name">
              <b>{currentCase.author}</b>
              {currentCase.verified && <span className="hh-verified" title="Akun Terverifikasi">✔</span>}
            </div>
            <small>
              {currentCase.handle} · {currentCase.timeAgo} · {currentCase.platform}
            </small>
          </div>
          <span className="hh-cat-badge">{currentCase.badge}</span>
        </div>

        <div className="hh-instruction">
          💡 Ketuk kalimat/bagian teks di bawah untuk memeriksa petunjuk tersembunyi!
        </div>

        <div className="hh-post-body">
          {currentCase.segments.map((seg, i) => {
            if (!seg.clue) {
              return <span key={i}>{seg.text}</span>
            }
            const isFound = foundClues.includes(seg.clue.id)
            return (
              <button
                key={seg.clue.id}
                type="button"
                onClick={() => toggleClue(seg.clue!.id, seg.clue!.label)}
                className={`hh-seg-btn ${isFound ? (seg.clue.isSuspicious ? 'found-bad' : 'found-good') : ''}`}
                title="Klik untuk memeriksa bagian ini"
              >
                {seg.text}
                {isFound && <span className="hh-tag">{seg.clue.label}</span>}
              </button>
            )
          })}
        </div>

        {lastDiscoveredClue && !selectedVerdict && (
          <div className={`hh-clue-note ${lastDiscoveredClue.isSuspicious ? 'warn' : 'ok'}`}>
            <b>🔎 {lastDiscoveredClue.label}:</b> {lastDiscoveredClue.hint}
          </div>
        )}

        <div className="hh-tools">
          <button
            type="button"
            className={`hh-tool-btn ${activeTool === 'source' ? 'active' : ''}`}
            onClick={() => setActiveTool(activeTool === 'source' ? null : 'source')}
          >
            🌐 Cek Sumber
          </button>
          <button
            type="button"
            className={`hh-tool-btn ${activeTool === 'comments' ? 'active' : ''}`}
            onClick={() => setActiveTool(activeTool === 'comments' ? null : 'comments')}
          >
            💬 Komentar Netizen ({currentCase.netizenComments.length})
          </button>
          <button
            type="button"
            className={`hh-tool-btn ${activeTool === 'tip' ? 'active' : ''}`}
            onClick={() => setActiveTool(activeTool === 'tip' ? null : 'tip')}
          >
            🧠 Tips Detektif
          </button>
        </div>

        {activeTool === 'source' && (
          <div className="hh-tool-panel">
            <div className="hh-tool-title">
              🌐 Hasil Pemeriksaan Sumber ·{' '}
              <span className={`hh-src-status ${currentCase.sourceCheck.status === 'Terverifikasi' ? 'ok' : 'warn'}`}>
                {currentCase.sourceCheck.status}
              </span>
            </div>
            <p>
              <b>Sumber/Domain:</b> {currentCase.sourceCheck.domain}
            </p>
            <p>{currentCase.sourceCheck.detail}</p>
          </div>
        )}

        {activeTool === 'comments' && (
          <div className="hh-tool-panel">
            <div className="hh-tool-title">💬 Diskusi Kolom Komentar</div>
            {currentCase.netizenComments.map((c, idx) => (
              <div key={idx} className="hh-comment">
                <b>{c.user}:</b> {c.text}
              </div>
            ))}
          </div>
        )}

        {activeTool === 'tip' && (
          <div className="hh-tool-panel">
            <div className="hh-tool-title">🧠 Panduan Berpikir Kritis</div>
            <p>{currentCase.detectiveTip}</p>
          </div>
        )}

        {!selectedVerdict ? (
          <div className="hh-verdicts">
            <button type="button" className="hh-vbtn fakta" onClick={() => handleVerdict('FAKTA')}>
              ✅ FAKTA
            </button>
            <button type="button" className="hh-vbtn opini" onClick={() => handleVerdict('OPINI')}>
              💭 OPINI
            </button>
            <button type="button" className="hh-vbtn hoaks" onClick={() => handleVerdict('HOAKS')}>
              🚨 HOAKS
            </button>
          </div>
        ) : (
          <div className={`hh-result-box ${selectedVerdict === currentCase.verdict ? 'right' : 'wrong'}`}>
            <div className="hh-result-head">
              <b>
                {selectedVerdict === currentCase.verdict
                  ? `🎉 Benar! Ini adalah ${currentCase.verdict}`
                  : `❌ Kurang Tepat! Ini sebenarnya ${currentCase.verdict}`}
              </b>
              <span>
                Petunjuk ditemukan: {foundClues.length}/{totalCluesInCase}
              </span>
            </div>
            <p>{currentCase.explanation}</p>
            <button type="button" className="btn" onClick={nextCase}>
              {caseIdx + 1 < cases.length ? 'Lanjut Kasus Berikutnya ▶' : 'Lihat Hasil Akhir 🏆'}
            </button>
          </div>
        )}
      </div>
      <PauseModal
        open={paused && !isOver}
        title="Pemburu Hoaks"
        subtitle={`${level ? `Level ${level} · ` : ''}Kasus ${Math.min(caseIdx + 1, cases.length)}/${cases.length} · Skor ${score}`}
        goal="Melatih literasi digital dengan memverifikasi sumber, membedakan fakta, opini, dan informasi keliru."
        onResume={() => setPaused(false)}
        onRestart={onAgain}
        onQuit={onQuit}
      />
    </div>
  )
}
