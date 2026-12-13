// Klien mabar: bicara dengan server/mabar.ts lewat /api/mabar (di-proxy oleh Vite).
export type RPlayer = { pub: string; name: string; score: number | null; host: boolean }
export type RoomSnap = {
  code: string; game: string; title: string; island: number
  state: 'lobby' | 'playing' | 'done'; startAt: number; now: number; me: string; players: RPlayer[]
}
export const DOWN = 'Server mabar belum menyala. Jalankan "npm run dev:all" di terminal.'

async function call<T>(act: string, body: unknown): Promise<T> {
  let r: Response
  try {
    r = await fetch(`/api/mabar/${act}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  } catch { throw new Error(DOWN) }
  let j: { error?: string } | null = null
  try { j = await r.json() } catch { throw new Error(DOWN) }
  if (!r.ok) throw new Error(j?.error || 'Terjadi kesalahan.')
  return j as T
}

export const createRoom = (name: string, game: string, title: string, island: number) =>
  call<{ code: string; token: string }>('create', { name, game, title, island })
export const joinRoom = (code: string, name: string) => call<{ code: string; token: string }>('join', { code, name })
export const startRoom = (code: string, token: string) => call<{ ok: true }>('start', { code, token })
export const sendScore = (code: string, token: string, score: number) => call<{ ok: true }>('score', { code, token, score })
export const leaveRoom = (code: string, token: string) => call<{ ok: true }>('leave', { code, token })

export function watchRoom(code: string, token: string, onRoom: (r: RoomSnap) => void, onState: (online: boolean, closed: boolean) => void) {
  const es = new EventSource(`/api/mabar/events?code=${encodeURIComponent(code)}&token=${encodeURIComponent(token)}`)
  es.onopen = () => onState(true, false)
  es.onmessage = e => { try { onRoom(JSON.parse(e.data) as RoomSnap) } catch { /* abaikan */ } }
  es.onerror = () => onState(false, es.readyState === EventSource.CLOSED)
  return () => es.close()
}
