import 'dotenv/config' // harus paling atas, sebelum db.ts membaca process.env
import path from 'node:path'
import express, { type Request, type Response, type NextFunction } from 'express'
import cookieParser from 'cookie-parser'
import { ZodError } from 'zod'
import { chatMiddleware } from './chat'
import { auth, me } from './auth'
import { profiles } from './profiles'
import { progress } from './progress'
import { ah, HttpError, authLimit, requireSession, sess } from './util'
import { exec } from './db'

if (!process.env.DB_USER || !process.env.DB_PASSWORD) {
  console.error('DB_USER / DB_PASSWORD belum diisi di .env (simpan .env sebagai UTF-8).')
  process.exit(1)
}

const app = express()
app.disable('x-powered-by')
if (process.env.TRUST_PROXY) app.set('trust proxy', 1) // isi bila di belakang Nginx/Cloudflare

// Obrolan Pandu: dipasang sebelum parser JSON karena middleware-nya membaca body sendiri.
app.use('/api/chat', chatMiddleware({
  anthropicKey: process.env.ANTHROPIC_API_KEY, anthropicModel: process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
  geminiKey: process.env.GEMINI_API_KEY, geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'
}))

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'same-origin')
  next()
})
app.use(express.json({ limit: '64kb' }))
app.use(cookieParser())

// Perlindungan CSRF tambahan: permintaan yang mengubah data harus berasal dari situs yang sama.
app.use('/api', (req, res, next) => {
  const origin = req.headers.origin
  if (req.method !== 'GET' && origin && new URL(origin).host !== req.headers.host)
    return void res.status(403).json({ error: 'Permintaan ditolak.' })
  next()
})

app.use('/api/auth', authLimit, auth)
app.use('/api/profiles', profiles)
app.use('/api/progress', progress)
app.get('/api/me', requireSession, ah(async (_req, res) => {
  const s = sess(res)
  res.json(await me(s.userId, s.profileId))
}))

if (process.env.NODE_ENV === 'production') {
  const dist = path.resolve('dist')
  app.use(express.static(dist))
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')))
}

app.use((e: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (e instanceof HttpError) return void res.status(e.status).json({ error: e.message })
  if (e instanceof ZodError) return void res.status(400).json({ error: e.issues[0]?.message || 'Data belum lengkap atau belum sesuai.' })
  if ((e as { code?: string }).code === 'ER_DUP_ENTRY') return void res.status(409).json({ error: 'Data ini sudah ada. Coba nama lain.' })
  const st = (e as { status?: number }).status
  if (st && st < 500) return void res.status(st).json({ error: 'Permintaan tidak valid.' })
  console.error(e)
  res.status(500).json({ error: 'Terjadi masalah di server.' })
})

// Bersihkan token kedaluwarsa tiap jam.
const clean = () => exec('DELETE FROM auth_tokens WHERE expires_at < NOW()').catch(e => console.error('Bersih-bersih gagal', e))
clean(); setInterval(clean, 3_600_000)

const port = Number(process.env.PORT || 3001)
app.listen(port, process.env.HOST || '127.0.0.1', () => console.log(`API Nusantara Quest di http://127.0.0.1:${port}`))
