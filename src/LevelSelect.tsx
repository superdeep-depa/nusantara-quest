import { MAX_LEVEL, TIERS } from './levels'
import './levels.css'

type Props = {
  title: string
  island: string
  emoji: string
  from: string
  to: string
  stars: number[]
  onPick: (level: number) => void
  onBack: () => void
}

export default function LevelSelect({ title, island, emoji, from, to, stars, onPick, onBack }: Props) {
  const open = (n: number) => n === 1 || (stars[n - 2] || 0) > 0 || (stars[n - 1] || 0) > 0
  const done = stars.filter(s => s > 0).length
  const total = stars.reduce((a, b) => a + (b || 0), 0)
  const current = Array.from({ length: MAX_LEVEL }, (_, i) => i + 1).find(n => open(n) && !stars[n - 1])

  return (
    <div className="layer"><div className="sheet lvsheet">
      <div className="lvhero" style={{ background: `linear-gradient(150deg,${from},${to})` }}>
        <span className="lvemo" aria-hidden="true">{emoji}</span>
        <div>
          <h2>Pilih Level</h2>
          <div>{title} · {island}</div>
        </div>
        <div className="lvsum">
          <span>✅ {done}/{MAX_LEVEL}</span>
          <span>⭐ {total}/{MAX_LEVEL * 3}</span>
        </div>
      </div>
      {TIERS.map(t => (
        <section key={t.name} className="lvtier">
          <h3><i style={{ background: t.color }} />{t.name} <small>Level {t.from}–{t.from + 4}</small></h3>
          <div className="lvgrid">
            {Array.from({ length: 5 }, (_, i) => t.from + i).map(n => {
              const ok = open(n), s = stars[n - 1] || 0
              return (
                <button key={n} className={`lvbtn${ok ? '' : ' locked'}${n === current ? ' current' : ''}`} disabled={!ok}
                  style={ok ? { borderTopColor: t.color } : undefined} onClick={() => onPick(n)}
                  aria-label={ok ? `Level ${n}, ${s} bintang` : `Level ${n} terkunci`}>
                  <b>{ok ? n : '🔒'}</b>
                  <span className="lvstars" aria-hidden="true">
                    {ok ? [1, 2, 3].map(k => <em key={k} className={k <= s ? 'on' : ''}>★</em>) : `Level ${n}`}
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      ))}
      <button className="btn ghost" onClick={onBack}>‹ Kembali</button>
    </div></div>
  )
}
