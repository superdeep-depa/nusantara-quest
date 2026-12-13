import { Router } from 'express'
import { z } from 'zod'
import { verify } from '@node-rs/argon2'
import { rows, exec } from './db'
import { ah, HttpError, hashPw, newToken, sha256, startSession, requireSession, sess, COOKIE } from './util'
import { sendMail } from './mail'

export const auth = Router()
const YEAR = new Date().getFullYear()
const email = z.string().trim().toLowerCase().email().max(255)
const password = z.string().min(8, 'Kata sandi minimal 8 karakter.').max(128)

let dummy: Promise<string> | undefined // supaya waktu respons sama baik email ada maupun tidak
const getDummy = () => (dummy ??= hashPw('dummy-password'))

/** Bentuk datanya sama dengan AccView di src/auth.ts. */
export async function me(userId: number, profileId: number | null) {
  const u = (await rows('SELECT id, email, role FROM users WHERE id = ?', [userId]))[0]
  const p = await rows('SELECT id, nickname, avatar, secret_kind FROM profiles WHERE user_id = ? ORDER BY id', [userId])
  return {
    id: String(u.id), email: u.email, teen: u.role === 'teen',
    kids: p.map(x => ({ id: String(x.id), name: x.nickname, avatar: x.avatar, kind: x.secret_kind ?? 'text' })),
    activeProfileId: profileId ? String(profileId) : null
  }
}

async function mailToken(userId: number, to: string, purpose: 'verify' | 'reset') {
  const t = newToken()
  const hours = purpose === 'verify' ? 24 : 1
  await exec(
    `INSERT INTO auth_tokens (user_id, token_hash, purpose, expires_at) VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL ${hours} HOUR))`,
    [userId, sha256(t), purpose]
  )
  const link = `${process.env.APP_URL || 'http://localhost:5173'}/?${purpose}=${t}`
  if (purpose === 'verify') {
    await sendMail(to, 'Konfirmasi email Nusantara Quest', `Halo! Buka tautan ini untuk mengonfirmasi emailmu (berlaku 24 jam):\n${link}`)
  } else {
    await sendMail(to, 'Atur ulang kata sandi Nusantara Quest', `Buka tautan ini untuk membuat kata sandi baru (berlaku 1 jam):\n${link}\nJika bukan kamu yang meminta, abaikan email ini.`)
  }
}

auth.post('/register', ah(async (req, res) => {
  const b = z.object({
    email, password, role: z.enum(['parent', 'teen']),
    birthYear: z.number().int().min(YEAR - 100).max(YEAR)
  }).parse(req.body)
  const age = YEAR - b.birthYear
  if (b.role === 'parent' && age < 18) throw new HttpError(400, 'Akun ini untuk orang tua atau wali (18 tahun ke atas).')
  if (b.role === 'teen' && (age < 13 || age >= 18)) throw new HttpError(400, 'Tahun lahir belum sesuai.')
  if ((await rows('SELECT id FROM users WHERE email = ?', [b.email])).length) throw new HttpError(409, 'Email ini sudah terdaftar. Coba masuk.')
  const r = await exec(
    'INSERT INTO users (email, password_hash, role, birth_year, terms_accepted_at) VALUES (?, ?, ?, ?, NOW())',
    [b.email, await hashPw(b.password), b.role, b.birthYear]
  )
  await mailToken(r.insertId, b.email, 'verify')
  await startSession(res, r.insertId)
  res.status(201).json(await me(r.insertId, null))
}))

auth.post('/verify', ah(async (req, res) => {
  const { token } = z.object({ token: z.string().length(64) }).parse(req.body)
  const t = (await rows(
    `SELECT id, user_id FROM auth_tokens WHERE token_hash = ? AND purpose = 'verify' AND used_at IS NULL AND expires_at > NOW()`,
    [sha256(token)]
  ))[0]
  if (!t) throw new HttpError(400, 'Tautan sudah tidak berlaku.')
  await exec('UPDATE users SET email_verified_at = NOW() WHERE id = ?', [t.user_id])
  await exec('UPDATE auth_tokens SET used_at = NOW() WHERE id = ?', [t.id])
  res.json({ ok: true })
}))

auth.post('/login', ah(async (req, res) => {
  const b = z.object({ email, password: z.string().max(128) }).parse(req.body)
  const u = (await rows('SELECT id, password_hash FROM users WHERE email = ?', [b.email]))[0]
  const ok = u ? await verify(u.password_hash, b.password) : (await verify(await getDummy(), b.password), false)
  if (!ok) throw new HttpError(401, 'Email atau kata sandi belum cocok.')
  await startSession(res, u.id)
  res.json(await me(u.id, null))
}))

auth.post('/logout', ah(async (req, res) => {
  const t = req.cookies?.[COOKIE]
  if (typeof t === 'string') await exec(`DELETE FROM auth_tokens WHERE token_hash = ? AND purpose = 'session'`, [sha256(t)])
  res.clearCookie(COOKIE, { path: '/' })
  res.json({ ok: true })
}))

// Jawaban selalu sama, supaya orang tidak bisa menebak email mana yang terdaftar.
auth.post('/forgot', ah(async (req, res) => {
  const b = z.object({ email }).parse(req.body)
  const u = (await rows('SELECT id FROM users WHERE email = ?', [b.email]))[0]
  if (u) await mailToken(u.id, b.email, 'reset')
  res.json({ ok: true })
}))

auth.post('/reset', ah(async (req, res) => {
  const b = z.object({ token: z.string().length(64), password }).parse(req.body)
  const t = (await rows(
    `SELECT id, user_id FROM auth_tokens WHERE token_hash = ? AND purpose = 'reset' AND used_at IS NULL AND expires_at > NOW()`,
    [sha256(b.token)]
  ))[0]
  if (!t) throw new HttpError(400, 'Tautan sudah tidak berlaku. Minta tautan baru.')
  await exec('UPDATE users SET password_hash = ? WHERE id = ?', [await hashPw(b.password), t.user_id])
  await exec('UPDATE auth_tokens SET used_at = NOW() WHERE id = ?', [t.id])
  await exec(`DELETE FROM auth_tokens WHERE user_id = ? AND purpose = 'session'`, [t.user_id]) // keluarkan semua perangkat
  res.json({ ok: true })
}))

// Gerbang orang tua: konfirmasi sandi, buka kunci menu kelola selama 5 menit.
auth.post('/confirm', requireSession, ah(async (req, res) => {
  const s = sess(res)
  const b = z.object({ password: z.string().max(128) }).parse(req.body)
  const u = (await rows('SELECT password_hash FROM users WHERE id = ?', [s.userId]))[0]
  if (!u || !(await verify(u.password_hash, b.password))) throw new HttpError(401, 'Kata sandi belum cocok.')
  await exec('UPDATE auth_tokens SET unlocked_until = DATE_ADD(NOW(), INTERVAL 5 MINUTE) WHERE id = ?', [s.tokenId])
  res.json({ ok: true })
}))
