import { useEffect, useRef, useState, type ComponentType } from 'react'
import * as M from './mabarApi'
import Mascot from './Mascot'

type GameDef = { title: string; Component: ComponentType<any> }
type Props = {
  gameId: string
  games: Record<string, GameDef>
  island: number
  onScore: (gameId: string, xp: number, coins: number) => void
  onExit: () => void
  onPlaying: (b: boolean) => void
  say: (m: string, parts?: string[]) => void
  msg: string
}
const NAME_KEY = 'nq-mabar-name'
const MEDAL = ['🥇', '🥈', '🥉']

export default function Mabar(p: Props) {
  const [name, setName] = useState(() => { try { return localStorage.getItem(NAME_KEY) || '' } catch { return '' } })
  const [codeIn, setCodeIn] = useState('')
  const [sess, setSess] = useState<{ code: string; token: string } | null>(null)
  const [room, setRoom] = useState<M.RoomSnap | null>(null)
  const [online, setOnline] = useState(true)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [, setTick] = useState(0)
  const offset = useRef(0)
  const sent = useRef(0)

  useEffect(() => {
    if (!sess) return
    return M.watchRoom(sess.code, sess.token, r => { offset.current = r.now - Date.now(); setRoom(r) }, (ok, closed) => {
      setOnline(ok)
      if (closed) { setErr('Room sudah ditutup.'); setSess(null); setRoom(null) }
    })
  }, [sess])

  useEffect(() => {
    if (room?.state !== 'playing') return
    const t = setInterval(() => setTick(n => n + 1), 200)
    return () => clearInterval(t)
  }, [room?.state])

  const remaining = room ? room.startAt - (Date.now() + offset.current) : 0
  const g = room ? p.games[room.game] : undefined
  const playingNow = !!room && room.state === 'playing' && remaining <= 0 && !!g
  useEffect(() => { p.onPlaying(playingNow); return () => p.onPlaying(false) }, [playingNow]) // eslint-disable-line react-hooks/exhaustive-deps

  const run = async (fn: () => Promise<void>) => {
    setErr(''); setBusy(true)
    try { await fn() } catch (e) { setErr((e as Error).message) } finally { setBusy(false) }
  }
  const nick = () => {
    const n = name.trim()
    if (!n) throw new Error('Isi nama panggilanmu dulu.')
    try { localStorage.setItem(NAME_KEY, n) } catch { /* abaikan */ }
    return n
  }
  const create = () => run(async () => { const n = nick(); setSess(await M.createRoom(n, p.gameId, p.games[p.gameId].title, p.island)) })
  const join = () => run(async () => {
    const n = nick()
    const code = codeIn.trim().toUpperCase()
    if (code.length !== 5) throw new Error('Kode room terdiri dari 5 huruf atau angka.')
    setSess(await M.joinRoom(code, n))
  })
  const start = () => sess && run(async () => { await M.startRoom(sess.code, sess.token) })
  const leave = async () => {
    if (sess) await M.leaveRoom(sess.code, sess.token).catch(() => undefined)
    setSess(null); setRoom(null)
  }
  const exit = () => { leave().then(p.onExit) }

  const finish = (xp: number, coins: number) => {
    if (!room || !sess) return
    p.onScore(room.game, xp, coins)
    if (sent.current !== room.startAt) {
      sent.current = room.startAt
      M.sendScore(sess.code, sess.token, xp).catch(() => { sent.current = 0 })
    }
  }

  const errEl = err ? <p className="mb-err" role="alert">{err}</p> : null
  const offEl = !online ? <div className="note">Terputus. Mencoba menyambung lagi…</div> : null

  // 1) Sedang bermain atau hitung mundur
  if (room?.state === 'playing' && g) {
    if (remaining > 0) {
      return <div className="layer"><div className="mb-count" aria-live="assertive">{Math.ceil(remaining / 1000)}</div></div>
    }
    const GameView = g.Component
    const waiting = room.players.filter(x => x.score === null).length
    return (
      <div className="layer gamelayer">
        <GameView key={room.startAt} onFinish={finish} onQuit={exit} onAgain={() => undefined} say={p.say} multiplayer />
        <div className="mb-bar" aria-live="polite">
          {room.players.map(x => <span key={x.pub} className={x.pub === room.me ? 'me' : ''}>{x.name}: {x.score ?? '…'}</span>)}
          {waiting > 0 && room.players.some(x => x.pub === room.me && x.score !== null) && <em>Menunggu {waiting} pemain…</em>}
        </div>
        <div className="dock"><Mascot text={p.msg} /></div>
      </div>
    )
  }

  // 2) Belum masuk room
  if (!sess) {
    return (
      <div className="layer"><div className="sheet">
        <h2>Mabar Bersama Teman</h2>
        <div>{p.games[p.gameId].title}</div>
        <label className="mb-lab" htmlFor="mb-name">Nama panggilan</label>
        <input id="mb-name" className="mb-in" maxLength={16} value={name} onChange={e => setName(e.target.value)} />
        <div className="mb-two">
          <div className="ibox">
            <div className="rtitle">Buat room baru</div>
            <p className="mb-hint">Kamu jadi pembuat room, lalu bagikan kodenya ke teman.</p>
            <button className="btn" disabled={busy} onClick={create}>Buat room</button>
          </div>
          <div className="ibox">
            <div className="rtitle">Gabung dengan kode</div>
            <p className="mb-hint">Game yang dimainkan mengikuti room temanmu.</p>
            <input className="mb-in mb-codein" aria-label="Kode room" maxLength={5} placeholder="KODE" value={codeIn} onChange={e => setCodeIn(e.target.value.toUpperCase())} />
            <button className="btn" disabled={busy} onClick={join}>Gabung</button>
          </div>
        </div>
        {errEl}
        <p><button className="btn ghost" onClick={p.onExit}>‹ Kembali</button></p>
      </div></div>
    )
  }

  // 3) Menyambung
  if (!room) {
    return <div className="layer"><div className="sheet"><h2>Menyambung ke room…</h2>{errEl}{offEl}<p><button className="btn ghost" onClick={exit}>Batal</button></p></div></div>
  }

  if (room.state === 'playing' && !g) {
    return <div className="layer"><div className="sheet"><h2>Game tidak tersedia</h2><p>Room ini memainkan game yang belum ada di aplikasimu.</p><button className="btn" onClick={exit}>Keluar</button></div></div>
  }

  const me = room.players.find(x => x.pub === room.me)
  const isHost = !!me?.host

  // 4) Hasil ronde
  if (room.state === 'done') {
    const ranked = [...room.players].sort((a, b) => (b.score ?? -1) - (a.score ?? -1))
    return (
      <div className="layer"><div className="sheet">
        <h2>🏆 Hasil Mabar</h2>
        <div>{room.title}</div>
        <div className="rank">
          {ranked.map((x, i) => (
            <div key={x.pub} className={`rrow${x.pub === room.me ? ' me' : ''}`}>
              <span className="rn">{MEDAL[i] ?? i + 1}</span><b>{x.name}</b><span className="rs">{x.score ?? 0}</span>
            </div>
          ))}
        </div>
        {errEl}{offEl}
        <p>
          {isHost ? <button className="btn" disabled={busy} onClick={start}>Main lagi</button> : <span className="mb-hint">Menunggu pembuat room…</span>}{' '}
          <button className="btn ghost" onClick={exit}>Keluar</button>
        </p>
      </div></div>
    )
  }

  // 5) Ruang tunggu
  return (
    <div className="layer"><div className="sheet">
      <h2>Ruang Tunggu</h2>
      <div>{room.title}</div>
      <div className="mb-code-wrap">
        <div className="mb-code" aria-label={`Kode room ${room.code}`}>{room.code}</div>
        <button className="btn" onClick={() => { navigator.clipboard?.writeText(room.code).catch(() => undefined) }}>Salin</button>
      </div>
      <p className="mb-hint">Minta temanmu memilih Mabar lalu memasukkan kode ini.</p>
      <div className="rank">
        {room.players.map(x => (
          <div key={x.pub} className={`rrow${x.pub === room.me ? ' me' : ''}`}>
            <span className="rn">{x.host ? '👑' : '🙂'}</span><b>{x.name}</b>
          </div>
        ))}
      </div>
      {errEl}{offEl}
      <p>
        {isHost
          ? <button className="btn" disabled={busy} onClick={start}>Mulai ▶</button>
          : <span className="mb-hint">Menunggu pembuat room memulai…</span>}{' '}
        <button className="btn ghost" onClick={exit}>Keluar room</button>
      </p>
    </div></div>
  )
}
