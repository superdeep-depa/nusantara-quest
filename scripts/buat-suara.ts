// Membuat rekaman suara Pandu (mp3) untuk semua kalimat di src/phrases.ts, memakai ElevenLabs.
// Jalankan: npm run suara          (membuat rekaman yang belum ada)
//           npm run suara -- --hitung   (hanya menghitung jumlah kalimat dan karakter, tanpa memakai kuota)
// Hasil: public/suara/*.mp3 dan public/suara/manifest.json
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { allPhrases } from '../src/phrases'

function readEnvFile(): Record<string, string> {
  try {
    const b = fs.readFileSync('.env')
    const text = b[0] === 0xff && b[1] === 0xfe ? b.toString('utf16le') : b.toString('utf8')
    const out: Record<string, string> = {}
    text.replace(/^\uFEFF/, '').split(/\r?\n/).forEach(l => { const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)$/); if (m) out[m[1]] = m[2].trim() })
    return out
  } catch { return {} }
}
const env = { ...readEnvFile(), ...process.env } as Record<string, string | undefined>
const phrases = allPhrases()
const chars = phrases.reduce((n, t) => n + t.length, 0)

if (process.argv.includes('--hitung')) {
  console.log(`Ada ${phrases.length} kalimat, total ${chars} karakter.`)
  console.log('Itu kira-kira jumlah kuota karakter yang dipakai untuk membuat semuanya (hanya sekali).')
  process.exit(0)
}

const KEY = env.ELEVEN_API_KEY
const VOICE = env.ELEVEN_VOICE_ID
const MODEL = env.ELEVEN_MODEL || 'eleven_multilingual_v2'
const BASE = env.ELEVEN_BASE_URL || 'https://api.elevenlabs.io'
if (!KEY || !VOICE) {
  console.error('Isi dulu dua baris ini di file .env:\n  ELEVEN_API_KEY=kunci_dari_elevenlabs\n  ELEVEN_VOICE_ID=id_suara_anak_laki_laki')
  process.exit(1)
}

const dir = path.resolve('public/suara')
fs.mkdirSync(dir, { recursive: true })
const manifestPath = path.join(dir, 'manifest.json')
const manifest: Record<string, string> = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {}
const hash = (t: string) => crypto.createHash('sha1').update(t).digest('hex').slice(0, 12)

let made = 0, skipped = 0
for (const text of phrases) {
  const file = `${hash(text)}.mp3`
  if (fs.existsSync(path.join(dir, file))) { manifest[text] = file; skipped++; continue }
  const res = await fetch(`${BASE}/v1/text-to-speech/${VOICE}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({ text, model_id: MODEL, voice_settings: { stability: 0.4, similarity_boost: 0.8, style: 0.5, use_speaker_boost: true } })
  })
  if (!res.ok) {
    console.error(`\nGagal (${res.status}) untuk: "${text}"\n${(await res.text()).slice(0, 300)}`)
    console.error('Yang sudah jadi tetap tersimpan. Perbaiki masalahnya lalu jalankan lagi, rekaman yang sudah ada dilewati.')
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 1))
    process.exit(1)
  }
  fs.writeFileSync(path.join(dir, file), Buffer.from(await res.arrayBuffer()))
  manifest[text] = file
  made++
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 1))
  process.stdout.write(`\r${made + skipped}/${phrases.length}`)
}
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 1))
console.log(`\nSelesai. Dibuat ${made}, dilewati ${skipped} (sudah ada). Muat ulang game untuk mendengarnya.`)
