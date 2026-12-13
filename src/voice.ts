// Suara Pandu — ekspresif, hangat, berjeda alami, dan tersinkronisasi dengan durasi bicara.
let muted = false
let chosen = ''
try {
  muted = localStorage.getItem('nq-mute') === '1'
  chosen = localStorage.getItem('nq-voice') || ''
} catch {
  /* abaikan */
}

let manifest: Record<string, string> = {}
let loading: Promise<boolean> | null = null

export function loadClips(): Promise<boolean> {
  if (!loading) {
    loading = fetch('/suara/manifest.json')
      .then(r => (r.ok ? r.json() : {}))
      .then((j: unknown) => {
        manifest = j && typeof j === 'object' ? (j as Record<string, string>) : {}
        return Object.keys(manifest).length > 0
      })
      .catch(() => false)
  }
  return loading
}
void loadClips()

const norm = (t: unknown) => (typeof t === 'string' ? t : t == null ? '' : String(t)).replace(/\s+/g, ' ').trim()
let token = 0
let audioEl: HTMLAudioElement | null = null
let audioCtx: AudioContext | null = null
let lastText = ''
let lastAt = 0
let speaking = false
let speakUntil = 0
const listeners = new Set<(isSpeaking: boolean, remainingMs: number) => void>()

function emitSpeech(isSpeaking: boolean, remainingMs = 0) {
  speaking = isSpeaking
  for (const fn of listeners) {
    try {
      fn(isSpeaking, remainingMs)
    } catch {
      /* abaikan */
    }
  }
}

export function onSpeechChange(fn: (isSpeaking: boolean, remainingMs: number) => void): () => void {
  listeners.add(fn)
  fn(speaking, Math.max(0, speakUntil - Date.now()))
  return () => {
    listeners.delete(fn)
  }
}

export function isSpeakingNow(): boolean {
  return speaking || Date.now() < speakUntil
}

export function estimateSpeechMs(input: string | string[]): number {
  const parts = (Array.isArray(input) ? input : [input]).map(norm).filter(Boolean)
  const text = parts.join(' ').replace(/\p{Extended_Pictographic}/gu, '').replace(/\s+/g, ' ').trim()
  if (!text) return 0
  // Perkiraan durasi bicara bahasa Indonesia wajar (~125 ms per karakter + jeda tanda baca)
  const punctPauses = (text.match(/[.!?…,;:]/g) || []).length * 260
  return Math.max(1800, text.length * 125 + punctPauses + 600)
}

export const isMuted = () => muted

export function stop() {
  token++
  speakUntil = 0
  try {
    audioEl?.pause()
  } catch {
    /* abaikan */
  }
  audioEl = null
  try {
    window.speechSynthesis?.cancel()
  } catch {
    /* abaikan */
  }
  emitSpeech(false, 0)
}

export function setMuted(m: boolean) {
  muted = m
  try {
    localStorage.setItem('nq-mute', m ? '1' : '0')
  } catch {
    /* abaikan */
  }
  if (m) stop()
}

function playWarmCue(kind: 'greet' | 'cheer' | 'think' = 'greet') {
  if (muted) return
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctx) return
    if (!audioCtx) audioCtx = new Ctx()
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume()
    }
    const now = audioCtx.currentTime
    const notes =
      kind === 'cheer'
        ? [523.25, 659.25, 783.99]
        : kind === 'think'
          ? [440, 493.88]
          : [493.88, 659.25]

    notes.forEach((freq, idx) => {
      if (!audioCtx) return
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.type = 'sine'
      const t0 = now + idx * 0.065
      osc.frequency.setValueAtTime(freq, t0)
      gain.gain.setValueAtTime(0.0001, t0)
      gain.gain.exponentialRampToValueAtTime(0.022, t0 + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13)
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start(t0)
      osc.stop(t0 + 0.14)
    })
  } catch {
    /* abaikan */
  }
}

const isMale = (n: string) => /\b(male|andika|pria|laki|bapak|david|mark|george|arief)\b/.test(n.toLowerCase())
const isNatural = (n: string) => /natural|neural|online|google|gadis|damayanti|premium|enhanced/i.test(n)

const score = (v: SpeechSynthesisVoice) => {
  const n = v.name.toLowerCase()
  let sc = 0
  if (v.lang.toLowerCase().startsWith('id')) sc += 14
  if (/gadis|damayanti|female|wanita|perempuan|indonesia|bahasa/.test(n)) sc += 7
  if (isNatural(n)) sc += 6
  if (isMale(n)) sc -= 6
  return sc
}

function allVoices(): SpeechSynthesisVoice[] {
  try {
    return window.speechSynthesis.getVoices()
  } catch {
    return []
  }
}

export function voiceList(): SpeechSynthesisVoice[] {
  const vs = [...allVoices()].sort((a, b) => score(b) - score(a))
  const id = vs.filter(v => v.lang.toLowerCase().startsWith('id'))
  return (id.length ? id : vs).slice(0, 12)
}

const current = (): SpeechSynthesisVoice | undefined => {
  const list = voiceList()
  return list.find(v => v.name === chosen) || list[0]
}

export const shortName = (v?: SpeechSynthesisVoice) =>
  v ? v.name.replace(/Microsoft |Google |Online|\(Natural\)|\(.*?\)|-.*$/g, '').trim() || v.name : ''

export const voiceName = () => shortName(current())

export function nextVoice(): string {
  const list = voiceList()
  if (!list.length) return ''
  const i = list.findIndex(v => v.name === (current()?.name ?? ''))
  const nx = list[(i + 1) % list.length]
  chosen = nx.name
  try {
    localStorage.setItem('nq-voice', chosen)
  } catch {
    /* abaikan */
  }
  playWarmCue('greet')
  return shortName(nx)
}

function splitNaturalPhrases(raw: unknown): string[] {
  const cleaned = (typeof raw === 'string' ? raw : raw == null ? '' : String(raw))
    .replace(/\p{Extended_Pictographic}/gu, '')
    .replace(/[“”"]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!cleaned) return []

  const rough = cleaned
    .split(/(?<=[.!?…])\s+|(?<=[,;:])\s+(?=\S{12,})/g)
    .map(s => s.trim())
    .filter(Boolean)

  const phrases: string[] = []
  for (const chunk of rough) {
    if (chunk.length <= 115) {
      phrases.push(chunk)
    } else {
      const words = chunk.split(' ')
      let buf = ''
      for (const w of words) {
        if ((buf + ' ' + w).trim().length > 105) {
          if (buf.trim()) phrases.push(buf.trim())
          buf = w
        } else {
          buf = (buf + ' ' + w).trim()
        }
      }
      if (buf.trim()) phrases.push(buf.trim())
    }
  }
  return phrases
}

function detectMood(phrase: string, index: number): { rate: number; pitch: number; pauseMs: number } {
  const lower = phrase.toLowerCase()
  const isQuestion = phrase.trim().endsWith('?')
  const isExclaim = phrase.trim().endsWith('!') || /hebat|mantap|keren|tepat|berhasil|selamat|hore/.test(lower)
  const isCaution = /hati-hati|salah|kurang|belum|awas|gagal|waspada|hati/.test(lower)

  const maleOffset = current() && isMale(current()!.name) ? 0.14 : 0
  const wavePitch = Math.sin(index * 1.1) * 0.05

  if (isQuestion) {
    return { rate: 1.0, pitch: 1.24 + maleOffset + wavePitch, pauseMs: 180 }
  }
  if (isExclaim) {
    return { rate: 1.04, pitch: 1.28 + maleOffset + wavePitch, pauseMs: 160 }
  }
  if (isCaution) {
    return { rate: 0.96, pitch: 1.12 + maleOffset + wavePitch, pauseMs: 210 }
  }
  return {
    rate: 1.0 + (index % 2 === 0 ? 0.02 : -0.01),
    pitch: 1.18 + maleOffset + wavePitch,
    pauseMs: 170,
  }
}

function speakSingleUtterance(phrase: string, my: number, index: number): Promise<void> {
  return new Promise(resolve => {
    try {
      const s = window.speechSynthesis
      if (!s || my !== token) return resolve()

      const u = new SpeechSynthesisUtterance(phrase)
      const v = current()
      const mood = detectMood(phrase, index)

      u.lang = v?.lang || 'id-ID'
      u.rate = mood.rate
      u.pitch = mood.pitch
      if (v) u.voice = v

      let settled = false
      const finish = () => {
        if (settled) return
        settled = true
        if (my !== token) return resolve()
        setTimeout(resolve, mood.pauseMs)
      }

      u.onend = finish
      u.onerror = finish
      setTimeout(finish, Math.max(6000, phrase.length * 145 + 1800))

      s.speak(u)
    } catch {
      resolve()
    }
  })
}

function clip(url: string, my: number): Promise<boolean> {
  return new Promise(resolve => {
    try {
      const a = new Audio(url)
      audioEl = a
      a.onended = () => resolve(true)
      a.onerror = () => resolve(false)
      const pr = a.play() as Promise<void> | undefined
      if (pr && typeof pr.catch === 'function') pr.catch(() => resolve(false))
      if (my !== token) {
        a.pause()
        resolve(true)
      }
    } catch {
      resolve(false)
    }
  })
}

async function play(parts: string[], my: number) {
  await loadClips()
  let phraseIdx = 0
  for (const p of parts) {
    if (my !== token) return
    const file = manifest[p]
    if (file) {
      const ok = await clip(`/suara/${file}`, my)
      if (ok) {
        phraseIdx++
        continue
      }
    }
    const subPhrases = splitNaturalPhrases(p)
    for (const sp of subPhrases) {
      if (my !== token) return
      await speakSingleUtterance(sp, my, phraseIdx++)
    }
  }
  if (my === token) {
    speakUntil = 0
    emitSpeech(false, 0)
  }
}

export function speak(input: unknown, force = false) {
  const parts = (Array.isArray(input) ? input : [input]).map(norm).filter(Boolean)
  if (!parts.length || (muted && !force)) return
  const joined = parts.join(' ')
  const now = Date.now()
  if (!force && joined === lastText && now - lastAt < 1800) return
  lastText = joined
  lastAt = now

  stop()
  const estMs = estimateSpeechMs(parts)
  speakUntil = now + estMs
  emitSpeech(true, estMs)

  const lower = joined.toLowerCase()
  if (/hebat|mantap|keren|tepat|berhasil|selamat|bintang/.test(lower)) {
    playWarmCue('cheer')
  } else if (/hati-hati|salah|kurang|belum|coba periksa/.test(lower)) {
    playWarmCue('think')
  } else {
    playWarmCue('greet')
  }
  void play(parts, token)
}
