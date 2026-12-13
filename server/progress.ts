import { Router } from 'express'
import { z } from 'zod'
import { rows, exec } from './db'
import { ah, HttpError, requireSession, sess } from './util'

export const progress = Router()
progress.use(requireSession)

// Progres milik profil yang sedang aktif di sesi (dipilih lewat POST /api/profiles/:id/enter).
progress.get('/', ah(async (_req, res) => {
  const s = sess(res)
  if (!s.profileId) throw new HttpError(409, 'Pilih profil dulu.')
  const r = (await rows('SELECT data FROM progress WHERE profile_id = ?', [s.profileId]))[0]
  res.json({ data: r ? (typeof r.data === 'string' ? JSON.parse(r.data) : r.data) : null })
}))

progress.put('/', ah(async (req, res) => {
  const s = sess(res)
  if (!s.profileId) throw new HttpError(409, 'Pilih profil dulu.')
  const b = z.object({ data: z.record(z.string(), z.unknown()) }).parse(req.body)
  const json = JSON.stringify(b.data)
  if (json.length > 60_000) throw new HttpError(413, 'Data progres terlalu besar.')
  await exec(
    'INSERT INTO progress (profile_id, data) VALUES (?, ?) AS new ON DUPLICATE KEY UPDATE data = new.data',
    [s.profileId, json]
  )
  res.json({ ok: true })
}))
