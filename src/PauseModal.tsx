import { useEffect } from 'react'
import { isMuted, setMuted, stop as stopVoice } from './voice'
import './pause.css'

type PauseModalProps = {
  open: boolean
  title: string
  subtitle?: string
  goal?: string
  onResume: () => void
  onRestart?: () => void
  onQuit: () => void
  onToggleMute?: () => void
  muted?: boolean
}

export function PauseButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="nq-pause-btn" onClick={onClick} aria-label="Jeda permainan (Esc)" title="Jeda permainan (Esc)">
      ⏸ Jeda
    </button>
  )
}

export default function PauseModal({
  open, title, subtitle, goal, onResume, onRestart, onQuit, onToggleMute, muted,
}: PauseModalProps) {
  useEffect(() => {
    if (!open) return
    stopVoice()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onResume() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onResume])

  if (!open) return null
  const currentMute = typeof muted === 'boolean' ? muted : isMuted()
  const handleSound = () => { if (onToggleMute) onToggleMute(); else setMuted(!currentMute) }

  return (
    <div className="nq-pause-backdrop" role="dialog" aria-modal="true" aria-labelledby="nq-pause-title">
      <div className="nq-pause-modal">
        <span className="nq-pause-badge">⏸ Permainan Dijeda</span>
        <h3 id="nq-pause-title">{title}</h3>
        {subtitle && <p className="nq-pause-sub">{subtitle}</p>}
        {goal && (
          <div className="nq-pause-goal">
            <strong>🎯 Tujuan Pembelajaran</strong>
            <span>{goal}</span>
          </div>
        )}
        <div className="nq-pause-actions">
          <button type="button" className="nq-pause-primary" onClick={onResume}>▶ Lanjutkan Bermain</button>
          <button type="button" className="nq-pause-secondary" onClick={handleSound}>{currentMute ? '🔇 Nyalakan Suara' : '🔊 Matikan Suara'}</button>
          {onRestart && <button type="button" className="nq-pause-secondary" onClick={onRestart}>↻ Ulangi dari Awal</button>}
          <button type="button" className="nq-pause-danger" onClick={onQuit}>‹ Keluar ke Menu</button>
        </div>
      </div>
    </div>
  )
}
