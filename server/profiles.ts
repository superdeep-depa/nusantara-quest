import { Router } from 'express'
import { z } from 'zod'
import { verify } from '@node-rs/argon2'
import { rows, exec } from './db'
import { ah, HttpError, hashPw, requireSession, sess, needUnlock, enterLimit } from './util'
import { me } from './auth'

export const profiles = Router()
profiles.use(requireSession)

const ICONS = ['🐯', '🐘', '🦜', '🐢', '🐒', '🦎', '🐠', '🦋', '🐓', '🐃', '🐊', '🐍']
const AVATARS = ['🐯', '🐘', '🦜', '🐢', '🐒', '🦎', '🐣']
const kind = z.enum(['pics', 'text'])
const id = z.coerce.number().int().positive()
const MAX_KIDS = 6

function checkSecret(k: 'pics' | 'text', s: string) {
  if (k === 'pics' && !(Array.from(s).length === 3 && Array.from(s).every(c => ICONS.includes(c))))
    throw new HttpError(400, 'Pilih 3 gambar rahasia.')
  if (k === 'text' && s.length < 4) throw new HttpError(400, 'Kata sandi minimal 4 karakter.')
}

profiles.post('/', ah(async (req, res) => {
  const s = sess(res)
  const b = z.object({
    nickname: z.string().trim().min(2).max(16),
    avatar: z.string().refine(a => AVATARS.includes(a)),
    kind, secret: z.string().max(64)
  }).parse(req.body)
  const teen = s.role === 'teen'
  if (!teen) needUnlock(res) // remaja boleh membuat profil pertamanya tanpa gerbang
  const count = Number((await rows('SELECT COUNT(*) AS n FROM profiles WHERE user_id = ?', [s.userId]))[0].n)
  if (teen && count >= 1) throw new HttpError(400, 'Akun ini hanya punya satu profil.')
  if (count >= MAX_KIDS) throw new HttpError(400, `Maksimal ${MAX_KIDS} profil.`)
  if (!teen) checkSecret(b.kind, b.secret)
  await exec(
    'INSERT INTO profiles (user_id, nickname, avatar, is_child, secret_kind, secret_hash) VALUES (?, ?, ?, ?, ?, ?)',
    [s.userId, b.nickname, b.avatar, teen ? 0 : 1, teen ? null : b.kind, teen ? null : await hashPw(b.secret)]
  )
  res.status(201).json(await me(s.userId, s.profileId))
}))

profiles.patch('/:id/secret', ah(async (req, res) => {
  const s = sess(res)
  needUnlock(res)
  const pid = id.parse(req.params.id)
  const b = z.object({ kind, secret: z.string().max(64) }).parse(req.body)
  checkSecret(b.kind, b.secret)
  const r = await exec(
    'UPDATE profiles SET secret_kind = ?, secret_hash = ?, failed_tries = 0, locked_until = NULL WHERE id = ? AND user_id = ?',
    [b.kind, await hashPw(b.secret), pid, s.userId]
  )
  if (!r.affectedRows) throw new HttpError(404, 'Profil tidak ditemukan.')
  res.json(await me(s.userId, s.profileId))
}))

profiles.delete('/:id', ah(async (req, res) => {
  const s = sess(res)
  needUnlock(res)
  const r = await exec('DELETE FROM profiles WHERE id = ? AND user_id = ?', [id.parse(req.params.id), s.userId])
  if (!r.affectedRows) throw new HttpError(404, 'Profil tidak ditemukan.')
  res.json(await me(s.userId, s.profileId))
}))

// Anak masuk dengan sandi gambar. Setiap 5 kali salah dikunci: 1 menit, 2, 4, ... maksimal 1 jam.
profiles.post('/:id/enter', enterLimit, ah(async (req, res) => {
  const s = sess(res)
  const pid = id.parse(req.params.id)
  const b = z.object({ secret: z.string().max(64) }).parse(req.body)
  const p = (await rows(
    `SELECT id, nickname, avatar, secret_hash, failed_tries,
            GREATEST(0, IFNULL(TIMESTAMPDIFF(SECOND, NOW(), locked_until), 0)) AS wait
       FROM profiles WHERE id = ? AND user_id = ?`, [pid, s.userId]
  ))[0]
  if (!p) throw new HttpError(404, 'Profil tidak ditemukan.') // juga untuk profil milik akun lain
  if (p.wait > 0) throw new HttpError(429, `Terlalu banyak salah. Coba lagi ${p.wait} detik lagi.`)
  if (p.secret_hash && !(await verify(p.secret_hash, b.secret))) {
    const n = Math.min(Number(p.failed_tries) + 1, 250)
    await exec('UPDATE profiles SET failed_tries = ? WHERE id = ?', [n, pid])
    if (n % 5 === 0) {
      const sec = Math.min(3600, 60 * 2 ** (n / 5 - 1))
      await exec(`UPDATE profiles SET locked_until = DATE_ADD(NOW(), INTERVAL ${Math.floor(sec)} SECOND) WHERE id = ?`, [pid])
    }
    throw new HttpError(401, 'Sandi belum cocok. Coba lagi.')
  }
  await exec('UPDATE profiles SET failed_tries = 0, locked_until = NULL WHERE id = ?', [pid])
  await exec('UPDATE auth_tokens SET profile_id = ? WHERE id = ?', [pid, s.tokenId])
  res.json({ id: String(pid), name: p.nickname, avatar: p.avatar, guest: false, accountId: String(s.userId) })
}))
