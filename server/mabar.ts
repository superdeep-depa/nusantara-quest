// Server mabar (multiplayer) sederhana: room di memori, update real-time lewat Server-Sent Events.
// Jalan di port 3002 (ubah dengan MABAR_PORT). Tidak butuh paket tambahan.
import http from 'node:http'
import { randomBytes } from 'node:crypto'

const PORT = Number(process.env.MABAR_PORT || 3002)
const HOST = '127.0.0.1'
const MAX_PLAYERS = 8
const MAX_ROOMS = 300
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // 32 karakter, tanpa I dan O

type Player = { token: string; pub: string; name: string; score: number | null; res: http.ServerResponse | null; gone: number }
type State = 'lobby' | 'playing' | 'done'
type Room = { code: string; game: string; title: string; island: number; host: string; state: State; startAt: number; players: Player[]; touched: number }
const rooms = new Map<string, Room>()

const bad = (m: string, status = 400) => Object.assign(new Error(m), { status })
const clean = (v: unknown, max: number, fb = '') => {
  const t = typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max) : ''
  return t || fb
}
const newCode = () => {
  for (let i = 0; i < 20; i++) {
    let c = ''
    for (let j = 0; j < 5; j++) c += ALPHA[randomBytes(1)[0] % ALPHA.length]
    if (!rooms.has(c)) return c
  }
  throw bad('Gagal membuat kode room.', 500)
}
const newPlayer = (name: string): Player => ({
  token: randomBytes(16).toString('hex'), pub: randomBytes(4).toString('hex'), name, score: null, res: null, gone: Date.now()
})

const snap = (r: Room, me: Player) => ({
  code: r.code, game: r.game, title: r.title, island: r.island, state: r.state, startAt: r.startAt, now: Date.now(), me: me.pub,
  players: r.players.map(p => ({ pub: p.pub, name: p.name, score: p.score, host: p.pub === r.host }))
})
const broadcast = (r: Room) => {
  r.touched = Date.now()
  for (const p of r.players) if (p.res) p.res.write(`data: ${JSON.stringify(snap(r, p))}\n\n`)
}
const checkDone = (r: Room) => {
  if (r.state === 'playing' && r.players.length > 0 && r.players.every(p => p.score !== null)) r.state = 'done'
}
const dropPlayer = (r: Room, p: Player) => {
  r.players = r.players.filter(x => x !== p)
  if (p.res) { try { p.res.end() } catch { /* abaikan */ } p.res = null }
  if (r.players.length === 0) { rooms.delete(r.code); return }
  if (r.host === p.pub) r.host = r.players[0].pub
  checkDone(r)
  broadcast(r)
}

const send = (res: http.ServerResponse, status: number, body: unknown) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(body))
}
const readBody = (req: http.IncomingMessage) => new Promise<Record<string, unknown>>((resolve, reject) => {
  let size = 0
  const chunks: Buffer[] = []
  req.on('data', (c: Buffer) => {
    size += c.length
    if (size > 4096) { reject(bad('Permintaan terlalu besar.', 413)); req.destroy(); return }
    chunks.push(c)
  })
  req.on('end', () => {
    try { const j = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); resolve(j && typeof j === 'object' ? j : {}) }
    catch { reject(bad('Format permintaan salah.')) }
  })
  req.on('error', () => reject(bad('Permintaan gagal.')))
})

const hits = new Map<string, { n: number; t: number }>()
const limited = (ip: string) => {
  const now = Date.now()
  const h = hits.get(ip)
  if (!h || now - h.t > 60_000) { hits.set(ip, { n: 1, t: now }); return false }
  return ++h.n > 120
}

const find = (code: unknown, token: unknown) => {
  const r = rooms.get(String(code ?? '').toUpperCase())
  const p = r?.players.find(x => x.token === token)
  if (!r || !p) throw bad('Room tidak ditemukan atau sudah ditutup.', 404)
  return { r, p }
}

const events = (req: http.IncomingMessage, res: http.ServerResponse, url: URL) => {
  let found
  try { found = find(url.searchParams.get('code'), url.searchParams.get('token')) }
  catch (e) { return send(res, (e as { status?: number }).status || 404, { error: (e as Error).message }) }
  const { r, p } = found
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' })
  res.write('retry: 2000\n\n')
  if (p.res && p.res !== res) { try { p.res.end() } catch { /* abaikan */ } }
  p.res = res
  p.gone = 0
  res.write(`data: ${JSON.stringify(snap(r, p))}\n\n`)
  req.on('close', () => { if (p.res === res) { p.res = null; p.gone = Date.now() } })
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost')
    if (!url.pathname.startsWith('/api/mabar/')) return send(res, 404, { error: 'Tidak ditemukan.' })
    const act = url.pathname.slice('/api/mabar/'.length)
    if (req.method === 'GET' && act === 'events') return events(req, res, url)
    if (req.method !== 'POST') return send(res, 405, { error: 'Metode tidak didukung.' })
    if (limited(req.socket.remoteAddress || '')) return send(res, 429, { error: 'Terlalu banyak permintaan. Tunggu sebentar.' })
    const b = await readBody(req)

    if (act === 'create') {
      if (rooms.size >= MAX_ROOMS) throw bad('Server sedang penuh, coba lagi nanti.', 503)
      const game = clean(b.game, 40)
      if (!/^[a-zA-Z0-9_-]+$/.test(game)) throw bad('Game tidak valid.')
      const p = newPlayer(clean(b.name, 16, 'Pemain'))
      const r: Room = { code: newCode(), game, title: clean(b.title, 60, game), island: Math.max(0, Math.min(99, Number(b.island) | 0)), host: p.pub, state: 'lobby', startAt: 0, players: [p], touched: Date.now() }
      rooms.set(r.code, r)
      return send(res, 200, { code: r.code, token: p.token })
    }
    if (act === 'join') {
      const r = rooms.get(String(b.code ?? '').toUpperCase().trim())
      if (!r) throw bad('Kode room tidak ditemukan.', 404)
      if (r.state === 'playing') throw bad('Permainan sudah dimulai. Tunggu ronde berikutnya.')
      if (r.players.length >= MAX_PLAYERS) throw bad('Room sudah penuh.')
      const p = newPlayer(clean(b.name, 16, 'Pemain'))
      r.players.push(p)
      broadcast(r)
      return send(res, 200, { code: r.code, token: p.token })
    }
    const { r, p } = find(b.code, b.token)
    if (act === 'start') {
      if (r.host !== p.pub) throw bad('Hanya pembuat room yang bisa memulai.', 403)
      if (r.state === 'playing') return send(res, 200, { ok: true })
      r.state = 'playing'
      r.startAt = Date.now() + 4000
      r.players.forEach(x => { x.score = null })
      broadcast(r)
      return send(res, 200, { ok: true })
    }
    if (act === 'score') {
      const sc = Number(b.score)
      if (!Number.isFinite(sc) || sc < 0 || sc > 1_000_000) throw bad('Skor tidak valid.')
      if (r.state !== 'playing' || Date.now() < r.startAt - 1000) throw bad('Belum waktunya mengirim skor.')
      if (p.score === null) {
        p.score = Math.floor(sc)
        checkDone(r)
        broadcast(r)
      }
      return send(res, 200, { ok: true })
    }
    if (act === 'leave') {
      dropPlayer(r, p)
      return send(res, 200, { ok: true })
    }
    return send(res, 404, { error: 'Tidak ditemukan.' })
  } catch (e) {
    const status = (e as { status?: number }).status
    if (status) return send(res, status, { error: (e as Error).message })
    console.error('[mabar]', e)
    return send(res, 500, { error: 'Terjadi kesalahan di server.' })
  }
})

// Sapuan berkala: kirim ping, buang pemain yang putus > 20 detik, akhiri ronde yang menggantung, hapus room lama.
setInterval(() => {
  const now = Date.now()
  for (const r of [...rooms.values()]) {
    if (now - r.touched > 2 * 3600_000) { r.players.forEach(p => p.res?.end()); rooms.delete(r.code); continue }
    for (const p of [...r.players]) {
      if (p.res) p.res.write(': ping\n\n')
      else if (p.gone && now - p.gone > 20_000) dropPlayer(r, p)
    }
    if (!rooms.has(r.code)) continue
    if (r.state === 'playing' && now > r.startAt + 10 * 60_000) {
      r.players.forEach(p => { if (p.score === null) p.score = 0 })
      r.state = 'done'
      broadcast(r)
    }
  }
}, 5000)

server.listen(PORT, HOST, () => console.log(`[mabar] siap di http://${HOST}:${PORT}`))
