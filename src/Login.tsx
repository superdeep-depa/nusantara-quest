import { useState } from 'react'
import * as A from './auth'

const ICONS = ['🐯', '🐘', '🦜', '🐢', '🐒', '🦎', '🐠', '🦋', '🐓', '🐃', '🐊', '🐍']
const AVATARS = ['🐯', '🐘', '🦜', '🐢', '🐒', '🦎']
const YEAR = new Date().getFullYear()
type View = 'home' | 'login' | 'age' | 'askparent' | 'register' | 'profiles' | 'pin' | 'gate' | 'kidform' | 'manage' | 'forgot'

function Pics({ v, set }: { v: string; set: (s: string) => void }) {
  const cur = Array.from(v)
  return (
    <div>
      <div className="lg-slots" aria-live="polite">
        {[0, 1, 2].map(i => <span key={i} className="lg-slot">{cur[i] || ''}</span>)}
        <button type="button" className="lg-link" onClick={() => set('')}>Ulangi</button>
      </div>
      <div className="lg-grid">
        {ICONS.map(ic => (
          <button type="button" key={ic} className="lg-ic" aria-label={`Gambar ${ic}`}
            onClick={() => cur.length < 3 && set(v + ic)}>{ic}</button>
        ))}
      </div>
    </div>
  )
}

function Secret({ kind, v, set }: { kind: A.Kind; v: string; set: (s: string) => void }) {
  return kind === 'pics'
    ? <Pics v={v} set={set} />
    : <input className="lg-in" type="password" autoComplete="off" placeholder="Kata sandi (minimal 4 karakter)"
        value={v} onChange={e => set(e.target.value)} />
}

function KindPick({ k, set }: { k: A.Kind; set: (k: A.Kind) => void }) {
  return (
    <div className="lg-kind" role="group" aria-label="Jenis sandi">
      <button type="button" aria-pressed={k === 'pics'} onClick={() => set('pics')}>Sandi gambar (mudah)</button>
      <button type="button" aria-pressed={k === 'text'} onClick={() => set('text')}>Kata sandi</button>
    </div>
  )
}

function Years({ id, v, set }: { id: string; v: number; set: (n: number) => void }) {
  return (
    <select id={id} className="lg-in" value={v || ''} onChange={e => set(Number(e.target.value))}>
      <option value="">Pilih tahun</option>
      {Array.from({ length: 100 }, (_, i) => YEAR - i).map(y => <option key={y} value={y}>{y}</option>)}
    </select>
  )
}

function NusantaraBackdrop() {
  return (
    <div className="lg-sky" aria-hidden="true">
      {/* Cahaya matahari tropis lembut */}
      <div className="lg-sun" />

      {/* Awan lembut melayang */}
      <i className="lg-cloud" style={{ top: '7%', left: '5%', ['--s' as string]: 0.95 }} />
      <i className="lg-cloud" style={{ top: '13%', right: '6%', ['--s' as string]: 0.72, animationDelay: '-5s' }} />
      <i className="lg-cloud" style={{ top: '24%', left: '22%', ['--s' as string]: 0.55, animationDelay: '-9s' }} />

      {/* Siluet Pegunungan Berapi & Candi Nusantara di cakrawala */}
      <svg className="lg-horizon" viewBox="0 0 1440 420" preserveAspectRatio="none">
        <defs>
          <linearGradient id="nqMtnFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6ea096" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#467c78" stopOpacity="0.82" />
          </linearGradient>
          <linearGradient id="nqMtnNear" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4c8c64" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#2a5e48" stopOpacity="0.96" />
          </linearGradient>
          <linearGradient id="nqSeaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2cb5c4" />
            <stop offset="45%" stopColor="#168da8" />
            <stop offset="100%" stopColor="#0d5f7a" />
          </linearGradient>
          <linearGradient id="nqSandGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f6dfa0" />
            <stop offset="100%" stopColor="#d9aa56" />
          </linearGradient>
        </defs>

        {/* Gunung berapi jauh */}
        <path d="M-40 245 Q140 135 280 215 Q430 95 590 210 Q760 120 930 205 Q1110 85 1290 205 Q1380 155 1480 235 L1480 265 L-40 265 Z" fill="url(#nqMtnFar)" />

        {/* Perbukitan hijau & siluet Candi Borobudur di kiri */}
        <path d="M-20 255 Q190 175 410 245 Q650 195 880 248 Q1150 170 1460 250 L1460 270 L-20 270 Z" fill="url(#nqMtnNear)" />

        {/* Siluet Candi Borobudur di bukit kiri */}
        <g transform="translate(155, 178)" fill="#2d5744" opacity="0.85">
          <rect x="0" y="34" width="110" height="10" rx="2" />
          <rect x="14" y="24" width="82" height="10" rx="2" />
          <rect x="28" y="14" width="54" height="10" rx="2" />
          <polygon points="55,0 44,14 66,14" />
          <polygon points="24,16 19,24 29,24" />
          <polygon points="86,16 81,24 91,24" />
        </g>

        {/* Siluet Rumah Gadang / Joglo di bukit kanan */}
        <g transform="translate(1150, 175)" fill="#2d5744" opacity="0.85">
          <polygon points="0,12 24,24 56,24 80,12 68,30 12,30" />
          <rect x="16" y="30" width="48" height="16" />
        </g>

        {/* Lautan Nusantara */}
        <rect x="0" y="248" width="1440" height="172" fill="url(#nqSeaGrad)" />

        {/* Kilau riak air laut */}
        <g stroke="#a5f3fc" strokeWidth="2.2" strokeLinecap="round" opacity="0.38" fill="none">
          <path d="M120 285 Q165 280 210 285" />
          <path d="M460 272 Q520 267 580 272" />
          <path d="M920 280 Q980 275 1040 280" />
          <path d="M1210 296 Q1265 291 1320 296" />
          <path d="M290 348 Q360 342 430 348" />
          <path d="M1030 356 Q1105 350 1180 356" />
        </g>

        {/* Pulau Kiri Depan (Rumah Adat, Pohon Kelapa, Bendera Merah Putih) */}
        <g transform="translate(75, 295)">
          <ellipse cx="145" cy="64" rx="145" ry="26" fill="#ffffff" opacity="0.32" />
          <ellipse cx="145" cy="60" rx="132" ry="22" fill="url(#nqSandGrad)" />
          <path d="M32 56 Q85 18 155 24 Q225 18 258 56 Z" fill="#4f9e44" />
          {/* Joglo kecil */}
          <rect x="115" y="18" width="42" height="18" rx="2" fill="#f3dfb9" stroke="#6b3e21" strokeWidth="2" />
          <polygon points="106,18 136,4 166,18" fill="#b84a27" />
          <polygon points="120,7 136,-3 152,7" fill="#822d14" />
          {/* Bendera Merah Putih */}
          <line x1="88" y1="-16" x2="88" y2="34" stroke="#f8fafc" strokeWidth="3" />
          <rect x="89" y="-15" width="26" height="8" fill="#dc2626" />
          <rect x="89" y="-7" width="26" height="8" fill="#ffffff" />
          {/* Pohon Kelapa */}
          <path d="M196 42 Q204 16 198 -8" stroke="#7c4d2b" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M198 -8 Q176 -16 168 -4 M198 -8 Q182 -24 195 -28 M198 -8 Q216 -22 224 -8 M198 -8 Q218 -8 222 4" stroke="#2f8536" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>

        {/* Pulau Kanan Depan (Candi Bentar, Pura, Pohon Kelapa) */}
        <g transform="translate(1075, 290)">
          <ellipse cx="155" cy="68" rx="150" ry="26" fill="#ffffff" opacity="0.32" />
          <ellipse cx="155" cy="64" rx="136" ry="22" fill="url(#nqSandGrad)" />
          <path d="M35 60 Q95 20 165 24 Q235 20 275 60 Z" fill="#4f9e44" />
          {/* Candi Bentar */}
          <polygon points="108,42 122,42 122,12 113,18" fill="#7c756d" />
          <polygon points="134,42 148,42 143,18 134,12" fill="#7c756d" />
          {/* Meru / Candi kecil */}
          <rect x="166" y="22" width="34" height="20" fill="#8a8279" />
          <polygon points="162,22 183,6 204,22" fill="#686159" />
          <polygon points="168,11 183,-2 198,11" fill="#7c756d" />
          {/* Pohon Kelapa */}
          <path d="M225 46 Q218 18 226 -6" stroke="#7c4d2b" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M226 -6 Q204 -14 196 -2 M226 -6 Q216 -24 228 -26 M226 -6 Q246 -20 252 -6 M226 -6 Q244 -4 246 8" stroke="#2f8536" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>

        {/* Perahu Jukung Bercadik & Pinisi di laut */}
        <g className="lg-boat-left" transform="translate(380, 315)">
          <path d="M0 18 Q24 26 52 18 L46 12 L6 12 Z" fill="#6b3818" />
          <line x1="26" y1="12" x2="26" y2="-16" stroke="#4a2510" strokeWidth="2.2" />
          <polygon points="27,-15 48,6 27,8" fill="#f59e0b" />
          <polygon points="25,-12 10,6 25,8" fill="#fef3c7" />
        </g>

        <g className="lg-boat-right" transform="translate(970, 318)">
          <path d="M0 18 Q26 26 56 18 L50 12 L6 12 Z" fill="#6b3818" />
          <line x1="28" y1="12" x2="28" y2="-18" stroke="#4a2510" strokeWidth="2.2" />
          <polygon points="29,-17 52,6 29,8" fill="#ea580c" />
          <polygon points="27,-13 11,6 27,8" fill="#fffbeb" />
        </g>
      </svg>
    </div>
  )
}

export default function Login({ onDone }: { onDone: (s: A.Session) => void }) {
  const [view, setView] = useState<View>('home')
  const [acc, setAcc] = useState<A.AccView | null>(null)
  const [unlocked, setUnlocked] = useState(false)
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [year, setYear] = useState(0)
  const [mode, setMode] = useState<A.Role>('parent')
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState(AVATARS[0])
  const [kind, setKind] = useState<A.Kind>('pics')
  const [secret, setSecret] = useState('')
  const [pick, setPick] = useState<A.KidView | null>(null)
  const [edit, setEdit] = useState<A.KidView | null>(null)
  const [del, setDel] = useState('')
  const [err, setErr] = useState('')

  const go = (v: View) => { setView(v); setErr(''); setSecret(''); setPw('') }
  const run = async (fn: () => Promise<void>) => {
    setErr('')
    try { await fn() } catch (e) { setErr((e as Error).message) }
  }
  const finish = (s: A.Session) => { setUnlocked(false); onDone(s) }
  const openKidForm = (k?: A.KidView) => {
    setEdit(k ?? null); setName(k?.name ?? ''); setAvatar(k?.avatar ?? AVATARS[0]); setKind(k?.kind ?? 'pics'); go('kidform')
  }
  const afterAccount = async (a: A.AccView) => {
    setAcc(a); setUnlocked(true)
    if (a.teen) {
      if (a.kids.length) finish(await A.enterKid(a.kids[0].id, ''))
      else openKidForm()
    } else if (a.kids.length) go('profiles')
    else openKidForm()
  }

  const errEl = err ? <p className="lg-err" role="alert">{err}</p> : null
  const back = (to: View = 'home') => <button type="button" className="lg-link" onClick={() => go(to)}>‹ Kembali</button>
  const sub = (e: React.FormEvent, fn: () => Promise<void>) => { e.preventDefault(); run(fn) }

  return (
    <main className="lg-wrap">
      <style>{CSS}</style>
      <NusantaraBackdrop />
      <div className="lg-col">
        {/* Papan Judul Ukiran Kayu Jati & Emas khas Nusantara Quest */}
        <header className="lg-brand-plaque">
          <div className="lg-brand-badge">✦ JELAJAH KEPULAUAN INDONESIA ✦</div>
          <div className="lg-brand-title">NUSANTARA QUEST</div>
          <div className="lg-brand-sub">Petualangan Literasi</div>
        </header>

        <section className="lg-card">
          {view === 'home' && (
            <>
              <h1>Selamat Datang, Petualang!</h1>
              <p className="lg-sub">Masuk dulu untuk mulai menjelajahi kepulauan literasi Nusantara.</p>
              <button className="lg-btn lg-yellow" onClick={() => {
                const d = A.device()
                if (!d) return go('login')
                setUnlocked(false)
                run(async () => { setAcc(d); if (d.teen && d.kids.length) finish(await A.enterKid(d.kids[0].id, '')); else go('profiles') })
              }}>Masuk</button>
              <button className="lg-btn lg-navy" onClick={() => { setYear(0); go('age') }}>Buat Akun Baru</button>
              <button className="lg-btn lg-line" onClick={() => onDone(A.guest())}>Main sebagai Tamu</button>
              <p className="lg-note">Progres tamu hanya tersimpan di perangkat ini.</p>
            </>
          )}

          {view === 'login' && (
            <form onSubmit={e => sub(e, async () => afterAccount(await A.loginAccount(email, pw)))}>
              <h1>Masuk Akun</h1>
              <p className="lg-sub">Untuk orang tua, atau remaja yang punya akun sendiri.</p>
              <label className="lg-lab" htmlFor="lg-mail">Email</label>
              <input id="lg-mail" className="lg-in" type="email" autoComplete="email" placeholder="nama@email.com" value={email} onChange={e => setEmail(e.target.value)} />
              <label className="lg-lab" htmlFor="lg-pw">Kata sandi</label>
              <input id="lg-pw" className="lg-in" type="password" autoComplete="current-password" placeholder="Masukkan kata sandi" value={pw} onChange={e => setPw(e.target.value)} />
              {errEl}
              <button className="lg-btn lg-yellow" type="submit">Masuk Sekarang</button>
              <div className="lg-row">{back()}<button type="button" className="lg-link" onClick={() => go('forgot')}>Lupa kata sandi?</button></div>
            </form>
          )}

          {view === 'age' && (
            <form onSubmit={e => sub(e, async () => {
              if (!year) throw new Error('Pilih tahun lahir dulu.')
              const age = A.ageOf(year)
              if (age < 13) return go('askparent')
              setMode(age < 18 ? 'teen' : 'parent')
              go('register')
            })}>
              <h1>Buat Akun</h1>
              <label className="lg-lab" htmlFor="lg-year">Kamu lahir tahun berapa?</label>
              <Years id="lg-year" v={year} set={setYear} />
              {errEl}
              <button className="lg-btn lg-yellow" type="submit">Lanjut</button>
              {back()}
            </form>
          )}

          {view === 'askparent' && (
            <>
              <h1>Minta orang tuamu membantu</h1>
              <p className="lg-sub">Orang tua yang membuat akun, lalu menambahkan profil untukmu. Kamu tidak perlu email.</p>
              <button className="lg-btn lg-yellow" onClick={() => { setMode('parent'); setYear(0); go('register') }}>Orang tua sudah di sini</button>
              <button className="lg-btn lg-line" onClick={() => onDone(A.guest())}>Main sebagai tamu dulu</button>
              {back('age')}
            </>
          )}

          {view === 'register' && (
            <form onSubmit={e => sub(e, async () => afterAccount(await A.registerAccount(email, pw, year, mode)))}>
              <h1>{mode === 'parent' ? 'Akun Orang Tua' : 'Akun Remaja'}</h1>
              {mode === 'parent' && (
                <>
                  <label className="lg-lab" htmlFor="lg-year">Tahun lahir orang tua atau wali</label>
                  <Years id="lg-year" v={year} set={setYear} />
                </>
              )}
              <label className="lg-lab" htmlFor="lg-mail">Email</label>
              <input id="lg-mail" className="lg-in" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
              <label className="lg-lab" htmlFor="lg-pw">Kata sandi (minimal 8 karakter)</label>
              <input id="lg-pw" className="lg-in" type="password" autoComplete="new-password" value={pw} onChange={e => setPw(e.target.value)} />
              {mode === 'parent' && <p className="lg-note">Dengan mendaftar, kamu setuju mendampingi anakmu bermain dan mengelola profilnya.</p>}
              {errEl}
              <button className="lg-btn lg-yellow" type="submit">Buat Akun</button>
              {back('age')}
            </form>
          )}

          {view === 'profiles' && acc && (
            <>
              <h1>Siapa yang main?</h1>
              {acc.kids.length === 0 && <p className="lg-sub">Belum ada profil. Minta orang tua menambahkannya.</p>}
              <div className="lg-kids">
                {acc.kids.map(k => (
                  <button key={k.id} className="lg-kid" onClick={() => { setPick(k); go('pin') }}>
                    <span className="lg-kav">{k.avatar}</span><span>{k.name}</span>
                  </button>
                ))}
              </div>
              <button className="lg-btn lg-line" onClick={() => (unlocked ? go('manage') : go('gate'))}>Untuk orang tua</button>
              <button className="lg-link" onClick={() => { A.signOutDevice(); setAcc(null); go('home') }}>Ganti akun</button>
            </>
          )}

          {view === 'pin' && pick && (
            <form onSubmit={e => sub(e, async () => finish(await A.enterKid(pick.id, secret)))}>
              <p className="lg-bigav">{pick.avatar}</p>
              <h1>Hai, {pick.name}!</h1>
              <p className="lg-sub">{pick.kind === 'pics' ? 'Pilih 3 gambar rahasiamu' : 'Ketik kata sandimu'}</p>
              <Secret kind={pick.kind} v={secret} set={setSecret} />
              {errEl}
              <button className="lg-btn lg-yellow" type="submit">Mulai Petualangan</button>
              {back('profiles')}
            </form>
          )}

          {view === 'gate' && (
            <form onSubmit={e => sub(e, async () => { await A.verifyOwner(pw); setUnlocked(true); go('manage') })}>
              <h1>Untuk orang tua</h1>
              <label className="lg-lab" htmlFor="lg-pw">Masukkan kata sandi akunmu</label>
              <input id="lg-pw" className="lg-in" type="password" autoComplete="current-password" value={pw} onChange={e => setPw(e.target.value)} />
              {errEl}
              <button className="lg-btn lg-yellow" type="submit">Buka</button>
              {back('profiles')}
            </form>
          )}

          {view === 'manage' && acc && (
            <>
              <h1>Kelola profil anak</h1>
              {acc.kids.map(k => (
                <div className="lg-krow" key={k.id}>
                  <span className="lg-kav">{k.avatar}</span><b>{k.name}</b>
                  <button className="lg-link" onClick={() => openKidForm(k)}>Ganti sandi</button>
                  <button className="lg-link" onClick={() => (del === k.id
                    ? run(async () => { setAcc(await A.removeKid(k.id)); setDel('') })
                    : setDel(k.id))}>{del === k.id ? 'Yakin hapus?' : 'Hapus'}</button>
                </div>
              ))}
              {errEl}
              {acc.kids.length < 6 && <button className="lg-btn lg-navy" onClick={() => openKidForm()}>Tambah anak</button>}
              <button className="lg-btn lg-yellow" onClick={() => { setUnlocked(false); setDel(''); go('profiles') }}>Selesai</button>
            </>
          )}

          {view === 'kidform' && acc && (
            <form onSubmit={e => sub(e, async () => {
              if (edit) { setAcc(await A.resetKid(edit.id, kind, secret)); return go('manage') }
              const a = await A.addKid(name, avatar, acc.teen ? 'text' : kind, secret)
              setAcc(a)
              if (a.teen) finish(await A.enterKid(a.kids[0].id, ''))
              else go('manage')
            })}>
              <h1>{edit ? `Ganti sandi ${edit.name}` : acc.teen ? 'Pilih namamu' : 'Tambah anak'}</h1>
              {!edit && (
                <>
                  <label className="lg-lab" htmlFor="lg-name">Nama panggilan (tidak perlu nama asli)</label>
                  <input id="lg-name" className="lg-in" maxLength={16} value={name} onChange={e => setName(e.target.value)} />
                  <p className="lg-lab">Pilih teman</p>
                  <div className="lg-av" role="group" aria-label="Pilih teman">
                    {AVATARS.map(a => <button type="button" key={a} aria-pressed={avatar === a} onClick={() => setAvatar(a)}>{a}</button>)}
                  </div>
                </>
              )}
              {!acc.teen && (
                <>
                  <p className="lg-lab">Sandi anak</p>
                  <KindPick k={kind} set={k => { setKind(k); setSecret('') }} />
                  <p className="lg-hint">{kind === 'pics' ? 'Pilih 3 gambar. Anak cukup mengingat urutannya.' : 'Untuk anak yang sudah lancar mengetik.'}</p>
                  <Secret kind={kind} v={secret} set={setSecret} />
                </>
              )}
              {errEl}
              <button className="lg-btn lg-yellow" type="submit">{acc.teen && !edit ? 'Mulai main' : 'Simpan'}</button>
              {!acc.teen && back('manage')}
            </form>
          )}

          {view === 'forgot' && (
            <>
              <h1>Lupa kata sandi</h1>
              <p className="lg-sub">Pengiriman email pemulihan aktif setelah server tersambung. Untuk saat ini, buat akun baru atau main sebagai tamu.</p>
              <p className="lg-note">Lupa sandi gambar anak? Orang tua bisa menggantinya lewat tombol "Untuk orang tua".</p>
              {back('login')}
            </>
          )}
        </section>
      </div>
    </main>
  )
}

const CSS = `
.lg-wrap {
  position: relative;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  overflow: hidden;
  padding: max(16px, env(safe-area-inset-top)) 16px max(16px, env(safe-area-inset-bottom));
  font-family: 'Baloo 2', system-ui, sans-serif;
  color: #2c1a0a;
  background: linear-gradient(180deg, #5da4cc 0%, #9cd1e8 36%, #e7f4e8 58%, #fff1d0 63%, #1c94b0 64%, #0f6885 100%);
}
.lg-sky {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}
.lg-sun {
  position: absolute;
  top: 7%;
  left: 50%;
  transform: translateX(-50%);
  width: 340px;
  height: 340px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 247, 214, 0.85) 0%, rgba(254, 240, 184, 0.28) 48%, transparent 72%);
}
.lg-cloud {
  position: absolute;
  width: 140px;
  height: 42px;
  border-radius: 999px;
  background: rgba(255, 253, 247, 0.92);
  transform: scale(var(--s, 1));
  box-shadow: 38px -16px 0 8px rgba(255, 253, 247, 0.92), 78px 0 0 0 rgba(255, 253, 247, 0.92);
  animation: lgd 22s ease-in-out infinite alternate;
}
.lg-horizon {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 62vh;
  min-height: 340px;
}
.lg-boat-left {
  animation: lgboat 5s ease-in-out infinite alternate;
}
.lg-boat-right {
  animation: lgboat 6s ease-in-out infinite alternate-reverse;
}
@keyframes lgboat {
  from { transform: translate(380px, 315px) rotate(-1.5deg); }
  to { transform: translate(394px, 312px) rotate(1.5deg); }
}
@keyframes lgd {
  to { transform: translateX(28px) scale(var(--s, 1)); }
}

.lg-col {
  position: relative;
  z-index: 2;
  width: min(445px, 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

/* Papan Judul Kayu Jati & Emas Songket */
.lg-brand-plaque {
  width: 100%;
  box-sizing: border-box;
  text-align: center;
  padding: 12px 20px 14px;
  border-radius: 22px;
  background:
    radial-gradient(circle at 16px 50%, rgba(251, 191, 36, 0.24) 0 5px, transparent 6px),
    radial-gradient(circle at calc(100% - 16px) 50%, rgba(251, 191, 36, 0.24) 0 5px, transparent 6px),
    linear-gradient(180deg, #6b3f1a 0%, #46250c 100%);
  border: 3px solid #e2a327;
  box-shadow:
    0 7px 0 #281304,
    0 16px 32px rgba(15, 23, 42, 0.34),
    inset 0 0 0 2px rgba(254, 243, 199, 0.32);
}
.lg-brand-badge {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.14em;
  color: #fde68a;
  margin-bottom: 2px;
}
.lg-brand-title {
  font-weight: 900;
  font-size: clamp(27px, 7vw, 36px);
  line-height: 1.05;
  letter-spacing: 0.03em;
  color: #fffbeb;
  text-shadow: 0 3px 0 #281304, 0 5px 12px rgba(0, 0, 0, 0.45);
}
.lg-brand-sub {
  margin-top: 2px;
  font-size: 15px;
  font-weight: 700;
  color: #fcd34d;
  letter-spacing: 0.04em;
}

/* Kartu Login Lontar Hangat berbingkai Emas & Cokelat Kayu */
.lg-card {
  width: 100%;
  box-sizing: border-box;
  max-height: calc(100dvh - 175px);
  overflow: auto;
  background: linear-gradient(180deg, rgba(255, 251, 238, 0.96) 0%, rgba(253, 244, 217, 0.95) 100%);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-radius: 28px;
  border: 3px solid #d99b26;
  padding: 22px 22px 20px;
  box-shadow:
    0 8px 0 #5b3211,
    0 20px 44px rgba(12, 34, 52, 0.35),
    inset 0 0 0 2px rgba(255, 255, 255, 0.8);
  text-align: center;
}
.lg-card h1 {
  margin: 0 0 4px;
  font-size: 1.62rem;
  font-weight: 800;
  line-height: 1.18;
  color: #3f220b;
}
.lg-sub {
  margin: 0 0 12px;
  font-size: 1rem;
  color: #634224;
  line-height: 1.35;
}
.lg-note, .lg-hint {
  margin: 10px 0 0;
  font-size: 0.88rem;
  color: #755333;
}
.lg-lab {
  display: block;
  text-align: left;
  margin: 12px 0 5px;
  font-weight: 700;
  color: #4a2a0e;
}
.lg-in {
  width: 100%;
  box-sizing: border-box;
  font: inherit;
  font-size: 1.05rem;
  padding: 10px 16px;
  border: 2.5px solid #78461b;
  border-radius: 16px;
  background: #fffdf7;
  color: #2c1a0a;
}
.lg-in:focus {
  outline: none;
  border-color: #d97706;
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.25);
}
.lg-btn {
  display: block;
  width: 100%;
  margin-top: 11px;
  font: inherit;
  font-size: 1.12rem;
  font-weight: 800;
  padding: 11px 18px;
  border-radius: 16px;
  border: 2.5px solid #3f220b;
  cursor: pointer;
  transition: transform 0.14s, filter 0.15s;
}
.lg-btn:hover {
  transform: translateY(-1px);
  filter: brightness(1.03);
}
.lg-yellow {
  background: linear-gradient(180deg, #ffd147 0%, #f5a623 100%);
  color: #331904;
  box-shadow: 0 4px 0 #9c5b0c, inset 0 1px 0 rgba(255, 255, 255, 0.65);
}
.lg-navy {
  background: linear-gradient(180deg, #1b4d6e 0%, #10324a 100%);
  color: #fffbeb;
  border-color: #0b2233;
  box-shadow: 0 4px 0 #091b29, inset 0 1px 0 rgba(255, 255, 255, 0.22);
}
.lg-line {
  background: rgba(255, 255, 255, 0.72);
  color: #4a2a0e;
  border-color: #9a6530;
  box-shadow: 0 3px 0 rgba(120, 70, 27, 0.25);
}
.lg-btn:active {
  transform: translateY(3px);
  box-shadow: none;
}
.lg-link {
  background: none;
  border: 0;
  font: inherit;
  font-weight: 700;
  color: #6b3b12;
  text-decoration: underline;
  cursor: pointer;
  padding: 8px 4px;
}
.lg-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 4px;
}
.lg-err {
  margin: 10px 0 0;
  color: #b91c1c;
  font-weight: 700;
  text-align: left;
  background: #fee2e2;
  border: 1.5px solid #fca5a5;
  border-radius: 12px;
  padding: 6px 10px;
}
.lg-slots {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
}
.lg-slot {
  width: 52px;
  height: 52px;
  display: grid;
  place-items: center;
  font-size: 1.8rem;
  border: 2.5px dashed #78461b;
  border-radius: 16px;
  background: #fffdf7;
}
.lg-grid, .lg-av {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 6px;
}
.lg-ic, .lg-av button {
  font-size: 1.7rem;
  line-height: 1;
  padding: 8px 0;
  border: 2.5px solid #78461b;
  border-radius: 14px;
  background: #fffdf7;
  cursor: pointer;
}
.lg-ic:active {
  background: #ffd147;
}
.lg-av button[aria-pressed=true], .lg-kind button[aria-pressed=true] {
  background: #ffd147;
}
.lg-kind {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.lg-kind button {
  font: inherit;
  font-weight: 700;
  padding: 8px 6px;
  border: 2.5px solid #78461b;
  border-radius: 14px;
  background: #fffdf7;
  color: #3f220b;
  cursor: pointer;
}
.lg-kids {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: 10px;
  margin: 8px 0;
}
.lg-kid {
  display: grid;
  justify-items: center;
  gap: 2px;
  font: inherit;
  font-size: 1.1rem;
  font-weight: 800;
  padding: 12px 6px;
  border: 2.5px solid #78461b;
  border-radius: 18px;
  background: #fffdf7;
  color: #3f220b;
  cursor: pointer;
}
.lg-kav {
  font-size: 2.2rem;
  line-height: 1.1;
}
.lg-bigav {
  margin: 0;
  font-size: 3rem;
}
.lg-krow {
  display: flex;
  align-items: center;
  gap: 8px;
  text-align: left;
  padding: 6px 0;
  border-bottom: 2px solid #e6cfa3;
}
.lg-krow b {
  flex: 1;
  font-size: 1.1rem;
}
.lg-krow .lg-kav {
  font-size: 1.8rem;
}
.lg-card :focus-visible {
  outline: 3px solid #d97706;
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .lg-cloud, .lg-boat-left, .lg-boat-right {
    animation: none;
  }
}
`
