// Model: akun induk (orang tua, atau remaja 13+ yang daftar sendiri) -> profil anak.
// Versi ini memakai localStorage sebagai pengganti sementara. Tiap fungsi ber-prefix
// "TODO API" nanti diganti pemanggilan fetch('/api/...') ke server Node + MySQL.
// Jangan pakai versi lokal ini untuk data sungguhan.

export type Kind = 'pics' | 'text'
export type Role = 'parent' | 'teen'
export type Session = { id: string; name: string; avatar: string; guest: boolean; accountId?: string }
export type KidView = { id: string; name: string; avatar: string; kind: Kind }
export type AccView = { id: string; email: string; teen: boolean; kids: KidView[] }

type Kid = KidView & { salt: string; hash: string; tries: number; lockedUntil: number }
type Acc = { id: string; email: string; salt: string; hash: string; teen: boolean; birthYear: number; kids: Kid[] }

const ACC = 'nq_accounts'
const DEV = 'nq_device'
const SES = 'nq_session'
const MAX_TRIES = 5
const LOCK_MS = 60_000
const MAX_KIDS = 6

const all = (): Acc[] => { try { return JSON.parse(localStorage.getItem(ACC) || '[]') } catch { return [] } }
const saveAll = (a: Acc[]) => localStorage.setItem(ACC, JSON.stringify(a))
const put = (a: Acc) => saveAll(all().map(x => (x.id === a.id ? a : x)))
const view = (a: Acc): AccView => ({
  id: a.id, email: a.email, teen: a.teen,
  kids: a.kids.map(({ id, name, avatar, kind }) => ({ id, name, avatar, kind }))
})
const current = (): Acc => {
  const a = all().find(x => x.id === localStorage.getItem(DEV))
  if (!a) throw new Error('Akun belum masuk di perangkat ini.')
  return a
}

async function hash(secret: string, salt: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${secret}`))
  return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('')
}
function checkSecret(kind: Kind, secret: string) {
  if (kind === 'pics' && Array.from(secret).length !== 3) throw new Error('Pilih 3 gambar rahasia.')
  if (kind === 'text' && secret.length < 4) throw new Error('Kata sandi minimal 4 karakter.')
}

export const ageOf = (birthYear: number) => new Date().getFullYear() - birthYear

/** Akun yang sedang diingat perangkat ini (null jika belum ada). */
export function device(): AccView | null {
  const a = all().find(x => x.id === localStorage.getItem(DEV))
  return a ? view(a) : null
}
export function signOutDevice() { localStorage.removeItem(DEV); localStorage.removeItem(SES) }
export function getSession(): Session | null {
  try { return JSON.parse(localStorage.getItem(SES) || 'null') } catch { return null }
}
export function logout() { localStorage.removeItem(SES) }
function open(s: Session) { localStorage.setItem(SES, JSON.stringify(s)); return s }

/** Tamu: tanpa data pribadi, progres hanya di perangkat ini. */
export function guest(): Session {
  return open({ id: 'guest', name: 'Tamu', avatar: '🐣', guest: true })
}

// TODO API: POST /api/auth/register
export async function registerAccount(email: string, password: string, birthYear: number, role: Role) {
  const e = email.trim().toLowerCase()
  const age = ageOf(birthYear)
  if (!birthYear) throw new Error('Pilih tahun lahir.')
  if (role === 'parent' && age < 18) throw new Error('Akun ini untuk orang tua atau wali (18 tahun ke atas).')
  if (role === 'teen' && (age < 13 || age >= 18)) throw new Error('Tahun lahir belum sesuai.')
  if (!/^\S+@\S+\.\S+$/.test(e)) throw new Error('Format email belum benar.')
  if (password.length < 8) throw new Error('Kata sandi minimal 8 karakter.')
  if (all().some(x => x.email === e)) throw new Error('Email ini sudah terdaftar. Coba masuk.')
  const salt = crypto.randomUUID()
  const acc: Acc = {
    id: crypto.randomUUID(), email: e, salt, hash: await hash(password, salt),
    teen: role === 'teen', birthYear, kids: []
  }
  saveAll([...all(), acc])
  localStorage.setItem(DEV, acc.id)
  return view(acc)
}

// TODO API: POST /api/auth/login
export async function loginAccount(email: string, password: string) {
  const a = all().find(x => x.email === email.trim().toLowerCase())
  if (!a || (await hash(password, a.salt)) !== a.hash) throw new Error('Email atau kata sandi belum cocok.')
  localStorage.setItem(DEV, a.id)
  return view(a)
}

/** Gerbang orang tua: minta ulang kata sandi sebelum membuka menu kelola. TODO API: POST /api/auth/confirm */
export async function verifyOwner(password: string) {
  const a = current()
  if ((await hash(password, a.salt)) !== a.hash) throw new Error('Kata sandi belum cocok.')
}

// TODO API: POST /api/profiles
export async function addKid(name: string, avatar: string, kind: Kind, secret: string) {
  const a = current()
  const n = name.trim()
  if (n.length < 2 || n.length > 16) throw new Error('Nama panggilan 2 sampai 16 huruf.')
  if (a.teen && a.kids.length >= 1) throw new Error('Akun ini hanya punya satu profil.')
  if (a.kids.length >= MAX_KIDS) throw new Error(`Maksimal ${MAX_KIDS} profil.`)
  if (a.kids.some(k => k.name.toLowerCase() === n.toLowerCase())) throw new Error('Nama ini sudah dipakai di akunmu.')
  if (!a.teen) checkSecret(kind, secret)
  const salt = crypto.randomUUID()
  a.kids.push({ id: crypto.randomUUID(), name: n, avatar, kind, salt, hash: await hash(secret, salt), tries: 0, lockedUntil: 0 })
  put(a)
  return view(a)
}

// TODO API: PATCH /api/profiles/:id/secret
export async function resetKid(id: string, kind: Kind, secret: string) {
  checkSecret(kind, secret)
  const a = current()
  const k = a.kids.find(x => x.id === id)
  if (!k) throw new Error('Profil tidak ditemukan.')
  k.kind = kind; k.hash = await hash(secret, k.salt); k.tries = 0; k.lockedUntil = 0
  put(a)
  return view(a)
}

// TODO API: DELETE /api/profiles/:id
export async function removeKid(id: string) {
  const a = current()
  a.kids = a.kids.filter(k => k.id !== id)
  put(a)
  return view(a)
}

/** Anak memilih profil lalu memasukkan sandi gambar. Salah 5x = dikunci 1 menit. TODO API: POST /api/profiles/:id/enter */
export async function enterKid(id: string, secret: string) {
  const a = current()
  const k = a.kids.find(x => x.id === id)
  if (!k) throw new Error('Profil tidak ditemukan.')
  const wait = Math.ceil((k.lockedUntil - Date.now()) / 1000)
  if (wait > 0) throw new Error(`Terlalu banyak salah. Coba lagi ${wait} detik lagi.`)
  if (!a.teen && (await hash(secret, k.salt)) !== k.hash) {
    k.tries += 1
    if (k.tries >= MAX_TRIES) { k.tries = 0; k.lockedUntil = Date.now() + LOCK_MS }
    put(a)
    throw new Error('Sandi belum cocok. Coba lagi.')
  }
  k.tries = 0
  put(a)
  return open({ id: k.id, name: k.name, avatar: k.avatar, guest: false, accountId: a.id })
}

/** Daftar seluruh profil pemain yang tersimpan di perangkat ini (untuk papan peringkat lokal). */
export function listAllProfiles(): { id: string; name: string; avatar: string }[] {
  const out: { id: string; name: string; avatar: string }[] = []
  for (const acc of all()) {
    for (const kid of acc.kids) {
      out.push({ id: kid.id, name: kid.name, avatar: kid.avatar })
    }
  }
  return out
}
