import crypto from 'node:crypto'
import type { Response, RequestHandler, Request } from 'express'
import rateLimit from 'express-rate-limit'
import { hash } from '@node-rs/argon2'
import { rows, exec } from './db'

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message) }
}

export const sha256 = (s: string) => crypto.createHash('sha256').update(s).digest('hex')
export const newToken = () => crypto.randomBytes(32).toString('hex')
// argon2id dengan parameter sesuai anjuran OWASP (19 MiB, 2 putaran)
export const hashPw = (p: string) => hash(p, { memoryCost: 19456, timeCost: 2, parallelism: 1 })

// Pembungkus agar error di handler async masuk ke penangan error Express.
export const ah = (fn: (req: Request, res: Response) => Promise<unknown>): RequestHandler =>
  (req, res, next) => { fn(req, res).catch(next) }

const msg = { error: 'Terlalu banyak percobaan. Coba lagi nanti.' }
export const authLimit = rateLimit({ windowMs: 15 * 60_000, limit: 30, standardHeaders: true, legacyHeaders: false, message: msg })
export const enterLimit = rateLimit({ windowMs: 15 * 60_000, limit: 60, standardHeaders: true, legacyHeaders: false, message: msg })

export const COOKIE = 'nq_sid'
const SESSION_DAYS = 30

export type Sess = { tokenId: number; userId: number; profileId: number | null; unlocked: boolean; role: 'parent' | 'teen' }
export const sess = (res: Response) => res.locals.sess as Sess

export async function startSession(res: Response, userId: number) {
  const t = newToken()
  await exec(
    `INSERT INTO auth_tokens (user_id, token_hash, purpose, expires_at)
     VALUES (?, ?, 'session', DATE_ADD(NOW(), INTERVAL ${SESSION_DAYS} DAY))`,
    [userId, sha256(t)]
  )
  res.cookie(COOKIE, t, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_DAYS * 86_400_000, path: '/'
  })
}

export const requireSession: RequestHandler = (req, res, next) => {
  const t = req.cookies?.[COOKIE]
  if (typeof t !== 'string') return void res.status(401).json({ error: 'Belum masuk.' })
  rows(
    `SELECT t.id AS tokenId, t.user_id AS userId, t.profile_id AS profileId,
            (t.unlocked_until IS NOT NULL AND t.unlocked_until > NOW()) AS unlocked, u.role AS role
       FROM auth_tokens t JOIN users u ON u.id = t.user_id
      WHERE t.token_hash = ? AND t.purpose = 'session' AND t.expires_at > NOW()`,
    [sha256(t)]
  ).then(r => {
    if (!r[0]) return void res.status(401).json({ error: 'Sesi sudah berakhir. Masuk lagi.' })
    res.locals.sess = { ...r[0], unlocked: !!r[0].unlocked } as Sess
    next()
  }).catch(next)
}

/** Gerbang orang tua: aksi sensitif butuh konfirmasi sandi dalam 5 menit terakhir. */
export function needUnlock(res: Response) {
  if (!sess(res).unlocked) throw new HttpError(403, 'Masukkan ulang kata sandi orang tua.')
}
