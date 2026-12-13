import { useEffect, useRef, useState } from 'react'
import { ISLANDS } from './data'
import RakaView from './RakaView'

type M = { who: 'bot' | 'me'; t: string }
const RIDDLES: [string, string][] = [
  ['Aku punya banyak halaman, tapi tidak punya kaki. Aku apa?', 'buku'],
  ['Huruf pertama dari kata APEL adalah huruf apa?', 'a'],
  ['Hewan berkaki empat yang suka mengeong. Siapa dia?', 'kucing'],
  ['Lawan kata dari BESAR adalah?', 'kecil'],
  ['Aku terbit tiap pagi dan isinya berita. Aku apa?', 'koran'],
  ['Pelangi punya berapa warna?', '7']
]
const STORIES = [
  'Si Kancil ingin menyeberangi sungai yang penuh buaya. Ia berkata akan menghitung jumlah buaya, lalu meminta mereka berbaris. Kancil melompat di punggung mereka sampai ke seberang. Pesannya: akal cerdik lebih berguna daripada kekuatan. Nah, apa ide pokok ceritanya?',
  'Malin Kundang pergi merantau dan menjadi kaya. Saat pulang, ia malu mengakui ibunya yang sederhana. Pesannya: hormati dan sayangi orang tua. Menurutmu, mengapa ibunya sedih?',
  'Timun Mas dikejar raksasa. Ia melempar biji timun, jarum, garam, dan terasi, yang berubah menjadi hutan, duri, laut, dan lumpur. Pesannya: tetap tenang dan berani saat ada masalah.'
]
const TIPS = [
  'Baca 15 menit setiap hari. Sedikit tapi rutin lebih ampuh daripada sekali lama.',
  'Setelah membaca satu paragraf, coba ceritakan ulang dengan kata-katamu sendiri.',
  'Kalau ada kata baru, tebak artinya dari kalimat di sekitarnya, lalu cek di kamus.',
  'Cari ide pokok: apa yang paling ingin disampaikan penulis dalam paragraf itu?',
  'Tanya dirimu: siapa, apa, kapan, di mana, mengapa, dan bagaimana?'
]
const pick = <T,>(a: T[], not = -1) => { let i; do i = Math.floor(Math.random() * a.length); while (a.length > 1 && i === not); return i }

function islandForAge(age: number) {
  return ISLANDS.find(it => { const n = (it.lv.match(/\d+/g) || []).map(Number); return age >= n[0] && age <= (n[1] ?? 200) }) || ISLANDS[0]
}

// Obrolan memakai AI lewat /api/chat. Kalau server/API key tidak tersedia, jatuh ke jawaban skrip bawaan.
export default function Chat({ onClose }: { onClose: () => void }) {
  const [ms, setMs] = useState<M[]>([{ who: 'bot', t: 'Halo, aku Pandu! Mau tebak-tebakan, dengar dongeng, atau minta tips membaca? Kamu juga bisa bilang umurmu, nanti kucarikan pulau yang cocok.' }])
  const [v, setV] = useState('')
  const [busy, setBusy] = useState(false)
  const [mode, setMode] = useState<'ai' | 'offline' | null>(null)
  const [why, setWhy] = useState('')
  const riddle = useRef<number | null>(null), lastR = useRef(-1), lastS = useRef(-1), lastT = useRef(-1)
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [ms])

  const answer = (raw: string): string => {
    const t = raw.toLowerCase()
    const intent = /(cerita|dongeng|tips|baca|belajar|pulau|umur|tahun|tebak|teka|halo|hai|nama|terima kasih|makasih)/.test(t)
    if (riddle.current !== null && !(intent && !/tebak|teka/.test(t))) {
      const [, ans] = RIDDLES[riddle.current]
      if (/menyerah|nyerah|tidak tahu|gak tau|nggak tau/.test(t)) { riddle.current = null; return `Jawabannya: ${ans.toUpperCase()}. Mau tebakan lagi? Ketik "tebak".` }
      if (new RegExp('(^|\\W)' + ans + '(\\W|$)').test(t)) { riddle.current = null; return 'Benar sekali! Kamu hebat! 🎉 Mau tebakan lagi? Ketik "tebak".' }
      return 'Belum tepat, coba lagi! Ketik "menyerah" kalau mau tahu jawabannya.'
    }
    riddle.current = null
    const age = t.match(/\d+/)
    if (age && /(umur|usia|tahun|th)/.test(t)) {
      const a = +age[0], it = islandForAge(a)
      return `Untuk umur ${a} tahun, pulau yang cocok adalah ${it.n} (${it.lv}). ${xpHint(it.need)}`
    }
    if (/tebak|teka/.test(t)) { const i = pick(RIDDLES, lastR.current); lastR.current = i; riddle.current = i; return 'Tebak ya! ' + RIDDLES[i][0] }
    if (/cerita|dongeng/.test(t)) { const i = pick(STORIES, lastS.current); lastS.current = i; return STORIES[i] }
    if (/tips|baca|belajar/.test(t)) { const i = pick(TIPS, lastT.current); lastT.current = i; return TIPS[i] }
    if (/pulau/.test(t)) return 'Ada 4 pulau: ' + ISLANDS.map(i => `${i.n} (${i.lv})`).join(', ') + '. Ketuk pulau di peta untuk berlayar.'
    if (/nama/.test(t)) return 'Namaku Pandu! Aku pemandu petualangan literasimu.'
    if (/terima kasih|makasih/.test(t)) return 'Sama-sama! Semangat membaca ya!'
    if (/halo|hai|hi\b/.test(t)) return 'Halo! Senang bertemu kamu. Mau tebak-tebakan atau dengar dongeng?'
    return 'Hmm, aku belum paham. Coba ketik "tebak", "cerita", "tips", "pulau", atau bilang umurmu, misalnya "aku umur 8 tahun".'
  }
  const xpHint = (need: number) => (need === 0 ? 'Pulau ini sudah terbuka, ayo berlayar!' : `Kumpulkan ${need} XP untuk membukanya.`)
  const send = async (txt: string) => {
    const t = txt.trim(); if (!t || busy) return
    const next: M[] = [...ms, { who: 'me', t }]; setMs(next); setV(''); setBusy(true)
    try {
      const r = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next.map(m => ({ role: m.who === 'me' ? 'user' : 'assistant', content: m.t })) })
      })
      let d: { reply?: string; error?: string; status?: number; detail?: string } = {}
      try { d = await r.json() } catch { throw new Error('Server obrolan tidak ditemukan. Pastikan folder server dan vite.config.ts sudah diganti, lalu restart npm run dev.') }
      if (!r.ok || !d.reply) {
        const reasons: Record<string, string> = {
          no_key: 'API key belum terbaca dari file .env (GEMINI_API_KEY atau ANTHROPIC_API_KEY). Isi lalu restart npm run dev.',
          rate: 'Terlalu banyak pesan, tunggu sebentar.',
          network: 'Server tidak bisa menghubungi layanan AI. Cek koneksi internet.',
          upstream: `Ditolak layanan AI (${d.status}): ${d.detail || 'cek kunci dan kuota'}`
        }
        throw new Error(reasons[d.error || ''] || `Server membalas error ${r.status}`)
      }
      setMode('ai'); setWhy(''); setMs(m => [...m, { who: 'bot', t: d.reply! }])
    } catch (e) { setMode('offline'); setWhy(e instanceof Error ? e.message : 'Tidak diketahui'); setMs(m => [...m, { who: 'bot', t: answer(t) }]) } // cadangan: skrip bawaan
    finally { setBusy(false) }
  }

  return (
    <div className="sheet chat" role="dialog" aria-label="Ngobrol dengan Pandu">
      <div className="chead"><RakaView msg={[...ms].reverse().find(m => m.who === 'bot')?.t || ''} w={64} h={72} bust /><div style={{ flex: 1 }}><h2>Ngobrol dengan Pandu</h2>{mode && <small>{mode === 'ai' ? '✨ Ditenagai AI' : 'Mode offline (jawaban bawaan)'}</small>}{mode === 'offline' && why && <small style={{ color: '#c0392b', opacity: 1 }}>Penyebab: {why}</small>}</div><button className="btn ghost" onClick={onClose}>Tutup</button></div>
      <div className="msgs">
        {ms.map((m, i) => <div key={i} className={'m ' + m.who}>{m.t}</div>)}
        {busy && <div className="m bot">Pandu sedang mengetik…</div>}
        <div ref={end} />
      </div>
      <div className="chips">
        {['Tebak', 'Ceritakan dongeng', 'Tips membaca', 'Aku umur 8 tahun'].map(c => <button key={c} className="chip" onClick={() => send(c)}>{c}</button>)}
      </div>
      <form className="chatin" onSubmit={e => { e.preventDefault(); send(v) }}>
        <input disabled={busy} value={v} onChange={e => setV(e.target.value)} placeholder="Ketik pesan..." aria-label="Pesan untuk Pandu" />
        <button className="btn" type="submit" disabled={busy}>Kirim</button>
      </form>
    </div>
  )
}
