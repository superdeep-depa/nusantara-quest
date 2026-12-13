// Membuat rekaman suara Pandu (mp3) GRATIS memakai suara neural Microsoft lewat paket Python "edge-tts".
// Hasilnya sama formatnya dengan skrip ElevenLabs: public/suara/*.mp3 + public/suara/manifest.json
//
// Persiapan (sekali saja):   pip install edge-tts
// Jalankan:                  npx tsx scripts/buat-suara-edge.ts
// Hanya hitung jumlah:       npx tsx scripts/buat-suara-edge.ts --hitung
// Pilih suara lain:          npx tsx scripts/buat-suara-edge.ts --voice id-ID-ArdiNeural
// Atur nada/kecepatan:       npx tsx scripts/buat-suara-edge.ts --pitch +20Hz --rate +5%
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { allPhrases } from '../src/phrases'

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`)
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback
}
const VOICE = arg('voice', 'id-ID-GadisNeural') // alternatif pria: id-ID-ArdiNeural
const PITCH = arg('pitch', '+15Hz')             // lebih tinggi = lebih ceria/seperti anak
const RATE = arg('rate', '+0%')

const phrases = allPhrases()
if (process.argv.includes('--hitung')) {
  console.log(`Ada ${phrases.length} kalimat. Suara: ${VOICE}, nada ${PITCH}, kecepatan ${RATE}.`)
  process.exit(0)
}

const dir = path.resolve('public/suara')
fs.mkdirSync(dir, { recursive: true })
const manifestPath = path.join(dir, 'manifest.json')
const manifest: Record<string, string> = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {}
const hash = (t: string) => crypto.createHash('sha1').update(t).digest('hex').slice(0, 12)

// Cari perintah Python yang tersedia
const py = ['python', 'py', 'python3'].find(c => spawnSync(c, ['-m', 'edge_tts', '--help'], { stdio: 'ignore' }).status === 0)
if (!py) {
  console.error('edge-tts belum terpasang. Jalankan dulu:  pip install edge-tts')
  process.exit(1)
}

let made = 0, skipped = 0
for (const text of phrases) {
  const file = `${hash(text)}.mp3`
  const out = path.join(dir, file)
  if (fs.existsSync(out)) { manifest[text] = file; skipped++; continue }
  // Emoji dibuang agar tidak dibacakan; teks diberikan lewat file agar aman dari tanda kutip.
  const spoken = text.replace(/\p{Extended_Pictographic}/gu, '').replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim()
  const tmp = path.join(dir, '_tmp.txt')
  fs.writeFileSync(tmp, spoken, 'utf8')
  const r = spawnSync(py, ['-m', 'edge_tts', '--voice', VOICE, `--pitch=${PITCH}`, `--rate=${RATE}`, '--file', tmp, '--write-media', out], { encoding: 'utf8' })
  fs.rmSync(tmp, { force: true })
  if (r.status !== 0 || !fs.existsSync(out)) {
    console.error(`\nGagal untuk: "${text}"\n${(r.stderr || '').slice(0, 300)}`)
    console.error('Yang sudah jadi tetap tersimpan. Cek koneksi internet lalu jalankan lagi (yang sudah ada dilewati).')
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 1))
    process.exit(1)
  }
  manifest[text] = file
  made++
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 1))
  process.stdout.write(`\r${made + skipped}/${phrases.length}`)
}
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 1))
console.log(`\nSelesai. Dibuat ${made}, dilewati ${skipped} (sudah ada). Jalankan "npm run build" lalu muat ulang game.`)
