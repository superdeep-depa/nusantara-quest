import { customOst } from './ost'
import { useEffect, useRef, useState } from 'react'
import type { GameProps } from './types'
import { MAX_LEVEL, type LevelProps } from './levels'
import { FREE_LEVEL, HEROES, HERO_KEY, RUN_LEVELS, loadHero, makeQuestion, type Hero, type Q } from './runnerData'
import { isMuted, stop as stopVoice } from './voice'
import './levels.css'
import './runner.css'
import PauseModal, { PauseButton } from './PauseModal'

// ================= Lari Kuis =================
// Lari seperti Subway Surfers. Di depan ada pertanyaan (setara kelas 3-6 SD) dan 3 gerbang jawaban (3 jalur).
// Geser / ketuk jalur / tekan tombol panah untuk memilih jalur yang jawabannya benar.
// Game ini TIDAK memakai suara orang: hanya musik dan efek suara buatan browser.
// Skor dihitung di klien (sama seperti game lain); pindahkan ke server bila perlu anti-curang.

const LANE_COL = ['#ff7a59', '#4d86f0', '#3fae4a']
const F = 14            // fokus kamera
const FAR = 140         // jarak pandang
const BASE = 12         // kecepatan dasar (satuan per detik)
const FONT = "'Baloo 2', system-ui, sans-serif"
const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'
const AUDIO_KEY = 'nq-runner-audio'
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
const hash = (n: number) => { let h = (n | 0) * 374761393 + 668265263; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }

// ---------- Audio: efek suara + musik pemacu semangat (dibuat browser, tanpa file) ----------
let ac: AudioContext | null = null
function audioCtx(): AudioContext | null {
  try {
    if (!ac) { const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; ac = new C() }
    if (ac.state === 'suspended') void ac.resume()
    return ac
  } catch { return null }
}
let AUDIO_ON = true
const soundOn = () => AUDIO_ON && !isMuted()
function tone(f: number, d: number, type: OscillatorType, v: number, when = 0, to = 0) {
  const c = audioCtx(); if (!c) return
  const t = c.currentTime + when, o = c.createOscillator(), g = c.createGain()
  o.type = type; o.frequency.setValueAtTime(f, t)
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + d)
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d)
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.03)
}
function sfx(k: 'coin' | 'ok' | 'bad' | 'jump' | 'hit' | 'go' | 'move' | 'win') {
  if (!soundOn()) return
  if (k === 'coin') { tone(988, 0.08, 'square', 0.04); tone(1319, 0.14, 'square', 0.04, 0.07) }
  else if (k === 'ok') { tone(523, 0.12, 'triangle', 0.2); tone(659, 0.12, 'triangle', 0.2, 0.1); tone(784, 0.22, 'triangle', 0.2, 0.2) }
  else if (k === 'bad') { tone(300, 0.25, 'sawtooth', 0.1, 0, 150) }
  else if (k === 'jump') { tone(300, 0.18, 'sine', 0.13, 0, 700) }
  else if (k === 'hit') { tone(180, 0.25, 'square', 0.1, 0, 80) }
  else if (k === 'move') { tone(440, 0.05, 'sine', 0.04, 0, 520) }
  else if (k === 'go') { tone(660, 0.3, 'triangle', 0.18) }
  else { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.18, i * 0.12)) }
}

// Musik: 8 birama, 4-on-the-floor, bass, arpeggio, dan melodi. Tempo naik seiring level.
const CH_ROOT = [45, 41, 48, 43, 45, 41, 48, 43]                       // A F C G A F C G
const CH_TONES = [[57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62], [57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62]]
const MEL = [
  [76, 0, 72, 76, 81, 0, 76, 72], [77, 0, 72, 77, 81, 0, 77, 72], [79, 0, 76, 79, 84, 0, 79, 76], [79, 0, 74, 79, 83, 0, 79, 74],
  [81, 81, 0, 79, 76, 0, 72, 76], [81, 81, 0, 77, 72, 0, 77, 81], [84, 84, 0, 79, 76, 79, 84, 0], [83, 79, 74, 79, 83, 0, 86, 0]
]
const mf = (m: number) => 440 * Math.pow(2, (m - 69) / 12)
type Music = { stop: () => void; setBpm: (b: number) => void }
function startMusic(bpm0: number): Music | null {
  const c = audioCtx(); if (!c) return null
  const master = c.createGain(); master.gain.setValueAtTime(0.0001, c.currentTime); master.gain.linearRampToValueAtTime(0.55, c.currentTime + 0.8); master.connect(c.destination)
  const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = nb.getChannelData(0)
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1
  let bpm = bpm0, step = 0, next = c.currentTime + 0.15
  const osc = (type: OscillatorType, f: number, t: number, d: number, v: number, lp = 0, to = 0) => {
    const o = c.createOscillator(), g = c.createGain()
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d)
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d)
    let out: AudioNode = o
    if (lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); out = fl }
    out.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.03)
  }
  const noise = (t: number, d: number, v: number, type: BiquadFilterType, freq: number) => {
    const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain()
    s.buffer = nb; fl.type = type; fl.frequency.value = freq
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d)
    s.connect(fl); fl.connect(g); g.connect(master); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02)
  }
  const play = (s: number, t: number) => {
    const bar = Math.floor(s / 16) % 8, st = s % 16, sixteenth = 60 / bpm / 4
    if (st % 4 === 0) osc('sine', 150, t, 0.16, 0.5, 0, 45)                                     // kick
    if (st === 4 || st === 12) { noise(t, 0.13, 0.22, 'bandpass', 1800); osc('triangle', 190, t, 0.08, 0.12) } // snare
    noise(t, st % 2 ? 0.03 : 0.05, st % 4 === 2 ? 0.1 : 0.05, 'highpass', 7000)                  // hi-hat
    if ([0, 3, 6, 8, 10, 14].includes(st)) osc('sawtooth', mf(CH_ROOT[bar] + (st === 6 || st === 14 ? 12 : 0)), t, sixteenth * 1.8, 0.2, 500) // bass
    osc('triangle', mf(CH_TONES[bar][[0, 1, 2, 1][st % 4]] + 12), t, sixteenth * 0.9, 0.06)       // arpeggio
    if (st % 2 === 0) { const m = MEL[bar][st / 2]; if (m) osc('square', mf(m), t, sixteenth * 1.9, 0.07, 3200) } // melodi
  }
  const timer = setInterval(() => {
    while (next < c.currentTime + 0.2) { if (soundOn()) play(step, next); next += 60 / bpm / 4; step++ }
  }, 50)
  return {
    setBpm: b => { bpm = b },
    stop: () => {
      clearInterval(timer)
      try { master.gain.cancelScheduledValues(c.currentTime); master.gain.setTargetAtTime(0, c.currentTime, 0.12) } catch { /* abaikan */ }
      setTimeout(() => { try { master.disconnect() } catch { /* abaikan */ } }, 700)
    }
  }
}

// ---------- Sprite: gambar pemandangan disiapkan SEKALI lalu hanya ditempel tiap frame (jauh lebih ringan) ----------
type Spr = { img: HTMLCanvasElement; w: number; h: number } // w, h dalam satuan lebar jalur
const mkc = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
function emojiSpr(ch: string, w: number): Spr {
  const c = mkc(128, 128), x = c.getContext('2d')!
  x.font = `104px ${EMOJI_FONT}`; x.textAlign = 'center'; x.textBaseline = 'bottom'; x.fillText(ch, 64, 124)
  return { img: c, w, h: w }
}
function candiSpr(seed: number): Spr {
  const kind = seed % 4
  if (kind === 0) {
    // Candi & Stupa Batu Andesit (inspirasi Borobudur)
    const W = 360, H = 440
    const c = mkc(W, H), x = c.getContext('2d')!
    const stoneDark = '#57534e', stoneMid = '#78716c', stoneLight = '#a8a29e'
    // Teras berundak
    const tiers = [
      [18, 350, W - 36, 90],
      [42, 275, W - 84, 78],
      [72, 210, W - 144, 68],
      [104, 155, W - 208, 58],
    ]
    tiers.forEach(([tx, ty, tw, th], idx) => {
      x.fillStyle = idx % 2 === 0 ? stoneMid : stoneDark
      x.beginPath(); x.roundRect(tx, ty, tw, th, 6); x.fill()
      x.fillStyle = stoneLight
      x.fillRect(tx + 4, ty, tw - 8, 8)
      // Relung / ukiran batu
      x.fillStyle = 'rgba(28, 25, 23, 0.35)'
      const cols = Math.max(3, Math.floor(tw / 46))
      for (let k = 0; k < cols; k++) {
        x.beginPath(); x.roundRect(tx + 16 + k * ((tw - 32) / cols), ty + 18, 20, th - 28, [10, 10, 2, 2]); x.fill()
      }
    })
    // Stupa utama di puncak
    x.fillStyle = stoneMid
    x.beginPath(); x.arc(W / 2, 130, 48, Math.PI, 0); x.fill()
    x.fillRect(W / 2 - 48, 128, 96, 28)
    // Lubang belah ketupat khas stupa
    x.fillStyle = '#292524'
    for (const dx of [-24, 0, 24]) {
      x.beginPath()
      x.moveTo(W / 2 + dx, 106); x.lineTo(W / 2 + dx + 8, 118); x.lineTo(W / 2 + dx, 130); x.lineTo(W / 2 + dx - 8, 118)
      x.fill()
    }
    // Puncak yasti
    x.fillStyle = stoneLight
    x.fillRect(W / 2 - 6, 46, 12, 42)
    x.beginPath(); x.arc(W / 2, 46, 11, 0, Math.PI * 2); x.fill()
    // Lumut hijau tropis halus di kaki candi
    x.fillStyle = 'rgba(74, 124, 68, 0.45)'
    x.fillRect(22, 422, W - 44, 18)
    return { img: c, w: 1.75, h: 1.75 * H / W }
  }
  if (kind === 1) {
    // Gapura Candi Bentar Bata Merah & Batu Ukiran
    const W = 340, H = 430
    const c = mkc(W, H), x = c.getContext('2d')!
    const brick = '#b4533c', brickDark = '#7c2d12', trim = '#d6c7b2'
    for (const side of [-1, 1]) {
      const baseX = side < 0 ? 28 : W - 138
      // Tubuh menara gapura meruncing
      for (let tier = 0; tier < 6; tier++) {
        const shrink = tier * 9
        const tw = 110 - shrink
        const tx = side < 0 ? baseX + shrink : baseX
        const ty = 350 - tier * 52
        x.fillStyle = tier % 2 === 0 ? brick : brickDark
        x.beginPath(); x.roundRect(tx, ty, tw, 54, 4); x.fill()
        x.fillStyle = trim
        x.fillRect(tx - 3, ty, tw + 6, 7)
      }
      // Alas batu
      x.fillStyle = '#78716c'
      x.fillRect(baseX - 6, 396, 122, 34)
    }
    return { img: c, w: 1.65, h: 1.65 * H / W }
  }
  if (kind === 2) {
    // Rumah Gadang Minangkabau (Atap Gonjong Tanduk Kerbau)
    const W = 360, H = 390
    const c = mkc(W, H), x = c.getContext('2d')!
    // Tiang panggung kayu
    x.fillStyle = '#451a03'
    for (const px of [68, 136, 224, 292]) x.fillRect(px, 285, 16, 105)
    // Dinding kayu berukir merah-emas
    x.fillStyle = '#7f1d1d'
    x.beginPath(); x.roundRect(48, 175, W - 96, 115, 8); x.fill()
    x.strokeStyle = '#fbbf24'; x.lineWidth = 4
    x.strokeRect(56, 183, W - 112, 99)
    // Jendela berukir
    for (const wx of [84, 162, 240]) {
      x.fillStyle = '#fef3c7'; x.fillRect(wx, 204, 36, 48)
      x.strokeStyle = '#92400e'; x.lineWidth = 3; x.strokeRect(wx, 204, 36, 48)
    }
    // Atap gonjong melengkung tajam ke kiri & kanan
    x.fillStyle = '#1c1917'
    x.beginPath()
    x.moveTo(14, 72)
    x.quadraticCurveTo(100, 165, 180, 128)
    x.quadraticCurveTo(260, 165, W - 14, 72)
    x.lineTo(W - 36, 180)
    x.lineTo(36, 180)
    x.closePath()
    x.fill()
    // Puncak emas gonjong
    x.fillStyle = '#f59e0b'
    x.beginPath(); x.arc(14, 72, 7, 0, 7); x.arc(W - 14, 72, 7, 0, 7); x.fill()
    return { img: c, w: 1.75, h: 1.75 * H / W }
  }
  // Rumah Joglo Jawa & Pendopo Kayu Jati
  const W = 350, H = 370
  const c = mkc(W, H), x = c.getContext('2d')!
  x.fillStyle = '#78350f'
  x.fillRect(46, 215, W - 92, 135)
  x.fillStyle = '#fef3c7'
  x.fillRect(138, 245, 74, 105)
  x.strokeStyle = '#d97706'; x.lineWidth = 4; x.strokeRect(138, 245, 74, 105)
  // Atap Joglo trapesium bertingkat
  x.fillStyle = '#9a3412'
  x.beginPath(); x.moveTo(20, 218); x.lineTo(95, 145); x.lineTo(W - 95, 145); x.lineTo(W - 20, 218); x.closePath(); x.fill()
  x.fillStyle = '#7c2d12'
  x.beginPath(); x.moveTo(95, 145); x.lineTo(145, 82); x.lineTo(W - 145, 82); x.lineTo(W - 95, 145); x.closePath(); x.fill()
  x.fillStyle = '#f59e0b'
  x.fillRect(142, 76, W - 284, 8)
  x.fillStyle = '#78716c'
  x.fillRect(34, 348, W - 68, 22)
  return { img: c, w: 1.7, h: 1.7 * H / W }
}

function treeSpr(kind: number): Spr {
  const c = mkc(220, 280), x = c.getContext('2d')!
  x.fillStyle = '#6b4423'; x.fillRect(98, 165, 24, 115)
  if (kind === 0) {
    // Pohon Beringin Rindang Nusantara dengan akar gantung
    x.strokeStyle = '#5c3a1e'; x.lineWidth = 4
    for (const rx of [78, 92, 128, 142]) {
      x.beginPath(); x.moveTo(rx, 150); x.lineTo(rx + (rx < 110 ? -6 : 6), 275); x.stroke()
    }
    for (const [cx, cy, r, col] of [[110, 118, 76, '#2d7a3e'], [66, 146, 52, '#3a964d'], [154, 146, 52, '#3a964d'], [110, 82, 56, '#4cb05e']] as [number, number, number, string][]) {
      x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill()
    }
  } else {
    // Pohon Cemara / Pinang Tropis
    for (let i = 0; i < 4; i++) {
      x.fillStyle = ['#236b43', '#2e8555', '#3ca168', '#52bd7e'][i]
      x.beginPath(); x.moveTo(110, 18 + i * 42); x.lineTo(40 + i * 12 - 10, 130 + i * 38); x.lineTo(180 - i * 12 + 10, 130 + i * 38); x.fill()
    }
  }
  return { img: c, w: 1.1, h: 1.1 * 280 / 220 }
}

function bushSpr(): Spr {
  const c = mkc(200, 110), x = c.getContext('2d')!
  for (const [cx, cy, r, col] of [[60, 70, 42, '#2f8540'], [110, 60, 50, '#3ca14e'], [150, 72, 38, '#2f8540']] as [number, number, number, string][]) {
    x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill()
  }
  // Bunga Kamboja & Melati Nusantara
  for (const [cx, cy, col] of [[70, 55, '#fffbeb'], [115, 45, '#fde047'], [140, 70, '#fda4af'], [90, 80, '#fff'], [55, 78, '#fde047']] as [number, number, string][]) {
    x.fillStyle = col; x.beginPath(); x.arc(cx, cy, 7, 0, 7); x.fill()
  }
  return { img: c, w: 0.9, h: 0.9 * 110 / 200 }
}

function lampSpr(): Spr {
  // Lentera Taman Batu Candi Nusantara
  const c = mkc(110, 330), x = c.getContext('2d')!
  const g = x.createRadialGradient(55, 76, 4, 55, 76, 44)
  g.addColorStop(0, 'rgba(255, 232, 130, 0.95)'); g.addColorStop(1, 'rgba(255, 232, 130, 0)')
  x.fillStyle = g; x.fillRect(10, 26, 90, 100)
  x.fillStyle = '#57534e'
  x.fillRect(36, 115, 38, 215)
  x.fillRect(26, 305, 58, 25)
  // Rumah lampu batu berukir
  x.fillStyle = '#fef08a'; x.fillRect(41, 62, 28, 38)
  x.fillStyle = '#44403c'
  x.beginPath(); x.moveTo(22, 62); x.lineTo(55, 28); x.lineTo(88, 62); x.closePath(); x.fill()
  return { img: c, w: 0.38, h: 0.38 * 330 / 110 }
}

function flagSpr(): Spr {
  // Umbul-umbul & Bendera Merah Putih Nusantara
  const c = mkc(110, 340), x = c.getContext('2d')!
  x.fillStyle = '#78350f'; x.fillRect(16, 18, 8, 322)
  x.fillStyle = '#dc2626'; x.beginPath(); x.moveTo(24, 24); x.quadraticCurveTo(66, 14, 102, 28); x.lineTo(102, 58); x.quadraticCurveTo(66, 46, 24, 58); x.fill()
  x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(24, 58); x.quadraticCurveTo(66, 46, 102, 58); x.lineTo(102, 88); x.quadraticCurveTo(66, 76, 24, 88); x.fill()
  x.fillStyle = '#f59e0b'; x.beginPath(); x.arc(20, 16, 8, 0, 7); x.fill()
  return { img: c, w: 0.44, h: 0.44 * 340 / 110 }
}

const BOARD = [
  ['BHINNEKA TUNGGAL IKA', '#991b1b'],
  ['SALAM LITERASI', '#0f766e'],
  ['JELAJAH NUSANTARA', '#b45309'],
  ['CINTA BUDAYA', '#1d4ed8'],
  ['GEMAR MEMBACA', '#6d28d9'],
  ['LESTARI INDONESIA', '#15803d'],
]
function boardSpr(i: number): Spr {
  // Papan Prasasti Kayu Jati Ukir
  const c = mkc(380, 300), x = c.getContext('2d')!
  const [t, col] = BOARD[i % BOARD.length]
  x.fillStyle = '#5c361a'; x.fillRect(68, 150, 16, 150); x.fillRect(296, 150, 16, 150)
  x.fillStyle = '#f59e0b'; x.beginPath(); x.roundRect(6, 22, 368, 138, 16); x.fill()
  x.fillStyle = col; x.beginPath(); x.roundRect(16, 32, 348, 118, 12); x.fill()
  x.strokeStyle = '#fde68a'; x.lineWidth = 3; x.strokeRect(22, 38, 336, 106)
  x.fillStyle = '#fffbeb'; x.textAlign = 'center'; x.textBaseline = 'middle'
  let fs = 54; x.font = `800 ${fs}px ${FONT}`; while (x.measureText(t).width > 312 && fs > 18) { fs -= 3; x.font = `800 ${fs}px ${FONT}` }
  x.fillText(t, 190, 92)
  return { img: c, w: 1.9, h: 1.9 * 300 / 380 }
}

function trainSpr(col: string): Spr {
  // Kereta Api Wisata Nusantara (Livery Batik & Merah-Emas)
  const c = mkc(260, 340), x = c.getContext('2d')!
  x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(10, 326, 240, 12)
  x.fillStyle = col; x.beginPath(); x.roundRect(20, 20, 220, 300, [60, 60, 12, 12]); x.fill()
  x.fillStyle = 'rgba(255,255,255,.28)'; x.beginPath(); x.roundRect(30, 28, 200, 40, [50, 50, 4, 4]); x.fill()
  x.fillStyle = '#10304f'; x.beginPath(); x.roundRect(50, 78, 160, 110, 16); x.fill()
  x.fillStyle = 'rgba(160,220,255,.55)'; x.fillRect(58, 86, 144, 22)
  // Sabuk motif batik emas
  x.fillStyle = '#f59e0b'; x.fillRect(20, 210, 220, 18)
  x.fillStyle = '#fffbeb'; x.fillRect(20, 216, 220, 6)
  x.fillStyle = '#fff6b8'; for (const cx of [62, 198]) { x.beginPath(); x.arc(cx, 262, 18, 0, 7); x.fill() }
  x.fillStyle = '#10304f'; x.fillRect(92, 246, 76, 30)
  x.fillStyle = '#ffd54f'; x.font = `800 22px ${FONT}`; x.textAlign = 'center'; x.fillText('KAI', 130, 268)
  return { img: c, w: 1.1, h: 1.1 * 340 / 260 }
}

type Sprites = { bld: Spr[]; tree: Spr[]; bush: Spr; palm: Spr; lamp: Spr; flag: Spr; board: Spr[]; train: Spr[]; cloud: HTMLCanvasElement[]; star: Spr; balloon: Spr }
let SPR: Sprites | null = null
function sprites(): Sprites {
  if (SPR) return SPR
  const cloud = [0, 1, 2].map(i => {
    const c = mkc(220, 90), x = c.getContext('2d')!
    x.fillStyle = 'rgba(255,255,255,.92)'
    for (const [cx, cy, r] of [[60, 56, 30], [100, 42, 38], [145, 54, 32], [182, 60, 22 + i * 3]]) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill() }
    x.fillRect(40, 58, 160, 24)
    return c
  })
  SPR = {
    bld: Array.from({ length: 8 }, (_, i) => candiSpr(i)), tree: [treeSpr(0), treeSpr(1)], bush: bushSpr(), palm: emojiSpr('🌴', 1.25), lamp: lampSpr(), flag: flagSpr(),
    board: [0, 1, 2, 3, 4, 5].map(boardSpr), train: ['#b91c1c', '#d97706', '#0f766e', '#1d4ed8'].map(trainSpr), cloud, star: emojiSpr('⭐', 0.3), balloon: emojiSpr('🏮', 0.9)
  }
  return SPR
}

// ---------- Menggambar karakter Nusantara (Pandu, Sari, Bimo, Kiki, Raka, Dayu) ----------
export function drawHero(ctx: CanvasRenderingContext2D, h: Hero, x: number, gy: number, u: number, t: number, tilt = 0, jump = 0) {
  const air = jump > 0.02
  const run = air ? 0.9 : Math.sin(t * 12)
  const bob = air ? 0 : Math.abs(Math.cos(t * 12)) * u * 0.035
  const legL = u * 0.35
  const hipY = gy - legL - jump * u - bob

  // Bayangan pijakan
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)'
  ctx.beginPath(); ctx.ellipse(x, gy + u * 0.02, u * 0.25 * (1 - jump * 0.35), u * 0.06, 0, 0, Math.PI * 2); ctx.fill()

  ctx.save(); ctx.translate(x, hipY); ctx.rotate(tilt); ctx.translate(-x, -hipY)
  ctx.lineCap = 'round'

  // Kaki & alas kaki
  for (const s of [1, -1]) {
    const a = run * 0.75 * s * (air ? 0.7 : 1)
    const fx = x + s * u * 0.08 + Math.sin(a) * legL * 0.95
    const fy = hipY + Math.cos(a) * legL * 0.95
    ctx.strokeStyle = h.pants; ctx.lineWidth = u * 0.12
    ctx.beginPath(); ctx.moveTo(x + s * u * 0.08, hipY); ctx.lineTo(fx, fy); ctx.stroke()
    ctx.fillStyle = h.id === 'bimo' ? '#1c1917' : '#78350f'
    ctx.beginPath(); ctx.ellipse(fx + u * 0.02, fy + u * 0.01, u * 0.085, u * 0.05, 0, 0, Math.PI * 2); ctx.fill()
  }

  // Ekor harimau untuk Kiki
  if (h.id === 'kiki') {
    const tailWag = Math.sin(t * 10) * u * 0.06
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = u * 0.065
    ctx.beginPath()
    ctx.moveTo(x - u * 0.14, hipY - u * 0.06)
    ctx.quadraticCurveTo(x - u * 0.34, hipY - u * 0.18 + tailWag, x - u * 0.28, hipY - u * 0.34 + tailWag)
    ctx.stroke()
  }

  // Busana daerah masing-masing tokoh Nusantara
  ctx.fillStyle = h.shirt
  ctx.beginPath(); ctx.roundRect(x - u * 0.19, hipY - u * 0.44, u * 0.38, u * 0.48, u * 0.1); ctx.fill()

  if (h.id === 'pandu') {
    // Rompi penjelajah & tali selempang kompas
    ctx.fillStyle = '#78350f'
    ctx.fillRect(x - u * 0.03, hipY - u * 0.44, u * 0.06, u * 0.46)
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = u * 0.045
    ctx.beginPath(); ctx.moveTo(x - u * 0.15, hipY - u * 0.42); ctx.lineTo(x + u * 0.15, hipY - u * 0.08); ctx.stroke()
    ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(x + u * 0.09, hipY - u * 0.16, u * 0.055, 0, Math.PI * 2); ctx.fill()
  } else if (h.id === 'sari') {
    // Kain batik & selendang ungu melambai
    ctx.fillStyle = '#92400e'
    ctx.beginPath(); ctx.roundRect(x - u * 0.19, hipY - u * 0.16, u * 0.38, u * 0.2, [0, 0, u * 0.08, u * 0.08]); ctx.fill()
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(x - u * 0.18, hipY - u * 0.17, u * 0.36, u * 0.04)
    ctx.fillStyle = '#c084fc'
    ctx.beginPath(); ctx.roundRect(x - u * 0.22, hipY - u * 0.2, u * 0.12, u * 0.26, u * 0.04); ctx.fill()
  } else if (h.id === 'bimo') {
    // Sabuk kain batik silat merah-emas
    ctx.fillStyle = '#dc2626'
    ctx.fillRect(x - u * 0.19, hipY - u * 0.18, u * 0.38, u * 0.08)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(x - u * 0.04, hipY - u * 0.18, u * 0.08, u * 0.18)
  } else if (h.id === 'kiki') {
    // Rompi batik coklat & sabuk merah Harimau Sumatera
    ctx.fillStyle = '#78350f'
    ctx.fillRect(x - u * 0.18, hipY - u * 0.42, u * 0.08, u * 0.42)
    ctx.fillRect(x + u * 0.1, hipY - u * 0.42, u * 0.08, u * 0.42)
    ctx.fillStyle = '#dc2626'
    ctx.fillRect(x - u * 0.18, hipY - u * 0.12, u * 0.36, u * 0.07)
  } else if (h.id === 'raka') {
    // Rompi pelajar Nusantara + gulungan naskah kuno di tangan kiri
    ctx.fillStyle = '#92400e'
    ctx.fillRect(x - u * 0.18, hipY - u * 0.43, u * 0.09, u * 0.43)
    ctx.fillRect(x + u * 0.09, hipY - u * 0.43, u * 0.09, u * 0.43)
    ctx.fillStyle = '#d97706'
    ctx.fillRect(x - u * 0.18, hipY - u * 0.1, u * 0.36, u * 0.07)
  } else if (h.id === 'dayu') {
    // Motif garis tenun ikat emas & merah
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(x - u * 0.18, hipY - u * 0.34, u * 0.36, u * 0.045)
    ctx.fillRect(x - u * 0.18, hipY - u * 0.15, u * 0.36, u * 0.055)
  }

  // Lengan
  for (const s of [1, -1]) {
    const a = -run * 0.85 * s - (air ? 1.2 : 0)
    const sx = x + s * u * 0.2, sy = hipY - u * 0.37
    const ex = sx + Math.sin(a) * u * 0.3 * 0.5 + s * u * 0.03, ey = sy + Math.cos(a) * u * 0.3
    ctx.strokeStyle = h.id === 'kiki' || h.id === 'dayu' ? h.skin : h.shirt
    ctx.lineWidth = u * 0.1
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke()
    if (h.id === 'bimo') {
      // Dekorasi pelindung pergelangan tangan merah
      ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(ex, ey, u * 0.058, 0, Math.PI * 2); ctx.fill()
    }
    ctx.fillStyle = h.skin; ctx.beginPath(); ctx.arc(ex, ey, u * 0.05, 0, Math.PI * 2); ctx.fill()
    // Gulungan naskah untuk Raka
    if (h.id === 'raka' && s === 1) {
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(-0.45)
      ctx.fillStyle = '#fef3c7'; ctx.fillRect(-u * 0.035, -u * 0.14, u * 0.07, u * 0.24)
      ctx.fillStyle = '#b45309'; ctx.fillRect(-u * 0.04, -u * 0.02, u * 0.08, u * 0.04)
      ctx.restore()
    }
  }

  // Kepala & atribut khas Nusantara
  const hy = hipY - u * 0.58, hr = u * 0.165
  ctx.fillStyle = h.skin
  ctx.fillRect(x - u * 0.05, hy + hr * 0.6, u * 0.1, u * 0.1)

  if (h.id === 'kiki') {
    // Telinga harimau Sumatera
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(x + s * hr * 0.78, hy - hr * 0.78, u * 0.065, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.arc(x + s * hr * 0.78, hy - hr * 0.78, u * 0.034, 0, Math.PI * 2); ctx.fill()
    }
    ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(x, hy, hr, 0, Math.PI * 2); ctx.fill()
    // Loreng harimau & ikat kepala batik
    ctx.fillStyle = '#78350f'
    ctx.fillRect(x - hr * 0.95, hy - hr * 0.45, hr * 1.9, u * 0.055)
    ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.ellipse(x, hy + hr * 0.34, hr * 0.58, hr * 0.36, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#1c1917'
    ctx.beginPath(); ctx.arc(x - hr * 0.34, hy + hr * 0.05, u * 0.024, 0, Math.PI * 2); ctx.arc(x + hr * 0.34, hy + hr * 0.05, u * 0.024, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.arc(x, hy + hr * 0.22, u * 0.026, 0, Math.PI * 2); ctx.fill()
  } else {
    // Telinga & kepala manusia
    ctx.beginPath(); ctx.arc(x - hr, hy + u * 0.02, u * 0.03, 0, Math.PI * 2); ctx.arc(x + hr, hy + u * 0.02, u * 0.03, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = h.skin; ctx.beginPath(); ctx.arc(x, hy, hr, 0, Math.PI * 2); ctx.fill()
    // Rambut
    ctx.fillStyle = h.hair; ctx.beginPath(); ctx.arc(x, hy - hr * 0.12, hr * 1.02, Math.PI, 0); ctx.fill()

    // Mata & senyum hangat
    ctx.fillStyle = '#1c1917'
    ctx.beginPath(); ctx.arc(x - hr * 0.35, hy + hr * 0.06, u * 0.022, 0, Math.PI * 2); ctx.arc(x + hr * 0.35, hy + hr * 0.06, u * 0.022, 0, Math.PI * 2); ctx.fill()
    ctx.strokeStyle = '#991b1b'; ctx.lineWidth = u * 0.02
    ctx.beginPath(); ctx.arc(x, hy + hr * 0.32, u * 0.045, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke()

    if (h.id === 'pandu' || h.id === 'raka') {
      // Blangkon Batik Nusantara
      ctx.fillStyle = '#6b4226'; ctx.beginPath(); ctx.arc(x, hy - hr * 0.16, hr * 1.08, Math.PI, 0); ctx.fill()
      ctx.fillStyle = '#d97706'; ctx.fillRect(x - hr * 1.06, hy - hr * 0.22, hr * 2.12, u * 0.045)
      if (h.id === 'raka') {
        // Kacamata bulat Raka
        ctx.strokeStyle = '#292524'; ctx.lineWidth = u * 0.022
        ctx.beginPath(); ctx.arc(x - hr * 0.35, hy + hr * 0.06, u * 0.055, 0, Math.PI * 2); ctx.stroke()
        ctx.beginPath(); ctx.arc(x + hr * 0.35, hy + hr * 0.06, u * 0.055, 0, Math.PI * 2); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(x - hr * 0.12, hy + hr * 0.06); ctx.lineTo(x + hr * 0.12, hy + hr * 0.06); ctx.stroke()
      }
    } else if (h.id === 'sari') {
      // Kepang rambut & bunga kamboja Bali
      const sw = Math.sin(t * 12) * u * 0.05
      ctx.fillStyle = h.hair; ctx.beginPath(); ctx.ellipse(x + hr * 0.85 + sw, hy + hr * 0.45, u * 0.055, u * 0.15, sw * 0.02, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#fffbeb'; ctx.beginPath(); ctx.arc(x - hr * 0.72, hy - hr * 0.48, u * 0.055, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(x - hr * 0.72, hy - hr * 0.48, u * 0.022, 0, Math.PI * 2); ctx.fill()
    } else if (h.id === 'bimo') {
      // Ikat kepala pendekar merah
      ctx.fillStyle = '#dc2626'; ctx.fillRect(x - hr * 1.04, hy - hr * 0.36, hr * 2.08, u * 0.06)
    } else if (h.id === 'dayu') {
      // Ikat kepala tenun & hiasan bulu adat
      ctx.fillStyle = '#b91c1c'; ctx.fillRect(x - hr * 1.04, hy - hr * 0.36, hr * 2.08, u * 0.06)
      ctx.fillStyle = '#fbbf24'; ctx.fillRect(x - hr * 1.04, hy - hr * 0.31, hr * 2.08, u * 0.025)
      ctx.fillStyle = '#fffbeb'; ctx.beginPath(); ctx.ellipse(x + hr * 0.82, hy - hr * 0.72, u * 0.03, u * 0.11, 0.45, 0, Math.PI * 2); ctx.fill()
    }
  }
  ctx.restore()
}

function HeroThumb({ hero, active }: { hero: Hero; active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current; if (!c) return
    const ctx = c.getContext('2d'); if (!ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    c.width = 100 * dpr; c.height = 120 * dpr
    let raf = 0
    const paint = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, 100, 120)
      drawHero(ctx, hero, 50, 108, 92, t, 0, 0)
    }
    if (active) { const t0 = performance.now(); const loop = (n: number) => { paint((n - t0) / 1000); raf = requestAnimationFrame(loop) }; raf = requestAnimationFrame(loop) }
    else paint(0.25)
    return () => cancelAnimationFrame(raf)
  }, [hero, active])
  return <canvas ref={ref} className="hthumb" width={100} height={120} aria-hidden="true" />
}

// Layar pilih karakter (dipanggil dari App sebelum pilih level)
export function RunnerHeroSelect({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const [id, setId] = useState(() => loadHero().id)
  const choose = (h: Hero) => { setId(h.id); try { localStorage.setItem(HERO_KEY, h.id) } catch { /* abaikan */ } }
  return (
    <div className="layer nq-candi-bg"><div className="sheet hsheet nq-nusantara-sheet">
      <div className="hhero nq-batik-banner">
        <span aria-hidden="true">🏛️</span>
        <div>
          <h2>Pilih Karakter Nusantara</h2>
          <div>Lari Kuis · Jelajahi Candi &amp; Budaya Indonesia!</div>
        </div>
      </div>
      <div className="hgrid">
        {HEROES.map(h => (
          <button key={h.id} className={'hcard nq-wood-card' + (h.id === id ? ' on' : '')} onClick={() => choose(h)} aria-pressed={h.id === id} aria-label={`${h.name}, ${h.tag} dari ${h.region}`}>
            <span className="nq-region-pill">{h.region}</span>
            <HeroThumb hero={h} active={h.id === id} />
            <b>{h.name}</b><small>{h.tag}</small>
          </button>
        ))}
      </div>
      <p><button className="btn" onClick={onNext}>Pilih Level ▶</button>{' '}<button className="btn ghost" onClick={onBack}>‹ Kembali</button></p>
    </div></div>
  )
}

// ================= Permainan =================
type Item = { k: 'coin' | 'hurdle'; z: number; lane: number; got?: boolean }
type Gate = { z: number; q: Q; done: boolean; pick: number; k: [number, number, number] }
type Train = { z: number; side: number; col: number }
type Part = { x: number; y: number; vx: number; vy: number; life: number }
type G = {
  phase: 'ready' | 'play' | 'over'; t: number; ready: number; count: number
  px: number; lane: number; jy: number; vy: number
  items: Item[]; gate: Gate | null; trains: Train[]; trainT: number; round: number; wait: number; dist: number
  score: number; lives: number; hurt: number; combo: number; correct: number; coins: number
  inv: number; shake: number; flash: number; fb: { ok: boolean; text: string; sub?: string; until: number } | null
  used: Set<string>; prevTag: string; reported: boolean; won: boolean; parts: Part[]; slow: number
}
type Geo = { W: number; H: number; cx: number; hor: number; gy: number; lw: number; bg: HTMLCanvasElement | null; fog: CanvasGradient | null }

export default function QuizRunner({ onFinish, onQuit, onAgain, level, onLevelClear, onNextLevel }: GameProps & LevelProps) {
  const L = level ? RUN_LEVELS[level - 1] : FREE_LEVEL
  const total = L.questions
  const hero = useRef<Hero>(loadHero()).current
  const box = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const [, tick] = useState(0)
  const redraw = () => tick(n => n + 1)
  const [audio, setAudio] = useState(() => { try { return localStorage.getItem(AUDIO_KEY) !== '0' } catch { return true } })
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)
  pausedRef.current = paused
  AUDIO_ON = audio
  const g = useRef<G>({
    phase: 'ready', t: 0, ready: 3.2, count: 4, px: 1, lane: 1, jy: 0, vy: 0,
    items: [], gate: null, trains: [], trainT: 2, round: 0, wait: 0, dist: 0,
    score: 0, lives: L.lives, hurt: 0, combo: 0, correct: 0, coins: 0,
    inv: 0, shake: 0, flash: 0, fb: null, used: new Set(), prevTag: '', reported: false, won: false, parts: [], slow: 1
  })
  const cb = useRef({ onFinish, onLevelClear })
  cb.current = { onFinish, onLevelClear }
  const music = useRef<Music | null>(null)

  const go = (l: number) => {
    const s = g.current; if (s.phase === 'over') return
    const n = clamp(l, 0, 2); if (n !== s.lane) { s.lane = n; sfx('move'); redraw() }
  }
  const jump = () => {
    const s = g.current; if (s.phase === 'over' || s.jy > 0.02) return
    s.vy = 3.4; s.jy = 0.01; sfx('jump')
  }
  const goRef = useRef({ go, jump }); goRef.current = { go, jump }
  const toggleAudio = () => {
    const n = !audio; setAudio(n); AUDIO_ON = n
    try { localStorage.setItem(AUDIO_KEY, n ? '1' : '0') } catch { /* abaikan */ }
  }

  useEffect(() => {
    const s = g.current
    stopVoice() // game ini tanpa suara orang
    const sp = sprites()
    const speedNow = () => BASE * L.speed * (1 + 0.012 * s.round) * s.slow
    music.current = customOst() ? null : startMusic(122 + (level ?? 6) * 2)
    const el = box.current!, c = cv.current!
    const ctx = c.getContext('2d', { alpha: false })!
    let geo: Geo = { W: 360, H: 400, cx: 180, hor: 100, gy: 330, lw: 100, bg: null, fog: null }

    const spawn = () => {
      const q = makeQuestion(L, s.used, s.prevTag); s.prevTag = q.tag
      s.slow = q.text.length > 110 ? 0.72 : 1 // bacaan panjang: jalan lebih pelan supaya sempat membaca
      const v = speedNow()
      const ZG = clamp(v * (L.think + Math.max(0, q.text.length - 45) * 0.07), 70, FAR - 12)
      s.round++
      ctx.font = `800 100px ${FONT}`
      const k = q.opts.map(o => Math.min(0.464, 79.12 / (ctx.measureText(o).width || 1))) as [number, number, number]
      s.gate = { z: ZG, q, done: false, pick: -1, k }
      let z = 14, lane = Math.floor(Math.random() * 3), hurdleDone = false
      while (z < ZG - 14) {
        if (!hurdleDone && z > 24 && Math.random() < L.hurdles * 0.5) {
          s.items.push({ k: 'hurdle', z, lane: Math.floor(Math.random() * 3) }); hurdleDone = true; z += 5; continue
        }
        const n = 3 + Math.floor(Math.random() * 3)
        for (let i = 0; i < n && z < ZG - 14; i++, z += 2.4) {
          if (!s.items.some(it => it.k === 'hurdle' && it.lane === lane && Math.abs(it.z - z) < 3.5)) s.items.push({ k: 'coin', z, lane })
        }
        z += 7; lane = clamp(lane + pick([-1, 1]), 0, 2)
      }
      music.current?.setBpm(122 + (level ?? 6) * 2 + s.round)
      redraw()
    }
    const burst = (x: number, y: number, n: number) => {
      for (let i = 0; i < n; i++) s.parts.push({ x, y, vx: (Math.random() - 0.5) * 320, vy: -120 - Math.random() * 220, life: 0.8 + Math.random() * 0.5 })
    }
    const finish = (won: boolean) => {
      if (s.phase === 'over') return
      s.phase = 'over'; s.won = won
      music.current?.stop(); music.current = null
      if (!s.reported) {
        s.reported = true
        cb.current.onFinish(s.score, Math.floor(s.score / 5))
        if (won && level) cb.current.onLevelClear?.(s.hurt === 0 ? 3 : s.hurt === 1 ? 2 : 1)
      }
      if (won) sfx('win')
      redraw()
    }
    const hurtMe = () => {
      s.lives--; s.hurt++; s.combo = 0; s.shake = 0.5; s.flash = 0.5; s.inv = 1.3; sfx('hit')
      if (s.lives <= 0) finish(false); else redraw()
    }
    const evaluate = () => {
      const gt = s.gate!; gt.done = true
      const lane = clamp(Math.round(s.px), 0, 2); gt.pick = lane
      const hx = geo.cx + (s.px - 1) * geo.lw, hy = geo.gy - geo.lw * 0.8
      if (lane === gt.q.ans) {
        s.combo++; s.correct++; s.score += 10 + Math.min(s.combo, 5) * 2
        s.fb = { ok: true, text: s.combo >= 3 ? `Benar! Kombo x${s.combo} 🔥` : 'Benar! ⭐', until: performance.now() + 1400 }
        sfx('ok'); burst(hx, hy, 14)
      } else {
        s.combo = 0; s.lives--; s.hurt++; s.shake = 0.5; s.flash = 0.5
        s.fb = { ok: false, text: `Jawabannya: ${gt.q.opts[gt.q.ans]}`, sub: gt.q.why, until: performance.now() + 2400 }
        sfx('bad')
      }
      s.wait = lane === gt.q.ans ? 1.1 : 2.3
      redraw()
    }

    const update = (dt: number) => {
      s.t += dt
      s.px += (s.lane - s.px) * Math.min(1, dt * 14)
      if (s.jy > 0 || s.vy > 0) { s.vy -= 9 * dt; s.jy += s.vy * dt; if (s.jy <= 0) { s.jy = 0; s.vy = 0 } }
      s.shake = Math.max(0, s.shake - dt); s.flash = Math.max(0, s.flash - dt); s.inv = Math.max(0, s.inv - dt)
      if (s.parts.length) {
        s.parts = s.parts.filter(p => (p.life -= dt) > 0)
        for (const p of s.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt }
      }
      if (s.fb && performance.now() > s.fb.until) { s.fb = null; redraw() }
      if (s.phase === 'over') return
      const v = s.phase === 'play' ? speedNow() : 7
      s.dist += v * dt
      // kereta di sisi jalan
      s.trainT -= dt
      if (s.trainT <= 0) { s.trains.push({ z: FAR, side: Math.random() < 0.5 ? -1 : 1, col: Math.floor(Math.random() * 4) }); s.trainT = 4 + Math.random() * 5 }
      for (const tr of s.trains) tr.z -= (v * 1.5 + 18) * dt
      if (s.trains.length && s.trains[0].z < -6) s.trains.shift()

      if (s.phase === 'ready') {
        s.ready -= dt
        const cn = Math.max(0, Math.ceil(s.ready - 0.2))
        if (cn !== s.count) { s.count = cn; if (cn > 0) sfx('move'); redraw() }
        if (s.ready <= 0.2) { s.phase = 'play'; sfx('go'); spawn() }
        return
      }
      const mv = v * dt, gt = s.gate
      if (gt) {
        gt.z -= mv
        if (!gt.done && gt.z <= 0) evaluate()
        if (gt.done) {
          s.wait -= dt
          if (s.wait <= 0) { if (s.lives <= 0) finish(false); else if (s.round >= total) finish(true); else spawn() }
        }
      }
      const ln = clamp(Math.round(s.px), 0, 2)
      for (const it of s.items) {
        it.z -= mv
        if (it.got || Math.abs(it.z) > 0.7 || it.lane !== ln) continue
        if (it.k === 'coin') { it.got = true; s.coins++; s.score += 1; sfx('coin'); redraw() }
        else if (s.jy < 0.22 && s.inv <= 0) { it.got = true; hurtMe() }
      }
      if (s.items.length && (s.items[0].z < -4 || s.items[0].got)) s.items = s.items.filter(it => it.z > -4 && !it.got)
    }

    // ---------- Gambar ----------
    const P = (z: number) => F / (F + z)
    const buildBg = () => {
      const { W, H, hor, gy, lw, cx } = geo
      const dpr = c.width / W
      const b = mkc(c.width, c.height), x = b.getContext('2d')!
      x.setTransform(dpr, 0, 0, dpr, 0, 0)
      const sky = x.createLinearGradient(0, 0, 0, hor)
      sky.addColorStop(0, '#1e6fb8'); sky.addColorStop(0.55, '#68bef0'); sky.addColorStop(1, '#e0f4ff')
      x.fillStyle = sky; x.fillRect(0, 0, W, hor + 1)
      const sunHalo = x.createRadialGradient(W * 0.8, hor * 0.4, 4, W * 0.8, hor * 0.4, Math.min(95, W * 0.14))
      sunHalo.addColorStop(0, 'rgba(255, 250, 214, 0.95)'); sunHalo.addColorStop(0.4, 'rgba(255, 236, 168, 0.42)'); sunHalo.addColorStop(1, 'rgba(255, 236, 168, 0)')
      x.fillStyle = sunHalo; x.beginPath(); x.arc(W * 0.8, hor * 0.4, Math.min(95, W * 0.14), 0, 7); x.fill()
      x.fillStyle = '#fff9db'; x.beginPath(); x.arc(W * 0.8, hor * 0.4, Math.min(30, W * 0.045), 0, 7); x.fill()
      x.fillStyle = '#6da89a'; x.beginPath(); x.moveTo(0, hor)
      for (let i = 0; i <= W; i += 14) x.lineTo(i, hor - 26 - Math.sin(i * 0.011 + 1) * 16 - Math.sin(i * 0.037) * 8)
      x.lineTo(W, hor); x.fill()
      x.fillStyle = '#4f9174'; x.beginPath(); x.moveTo(0, hor)
      for (let i = 0; i <= W; i += 14) x.lineTo(i, hor - 11 - Math.sin(i * 0.02 + 3) * 9)
      x.lineTo(W, hor); x.fill()
      const grass = x.createLinearGradient(0, hor, 0, H)
      grass.addColorStop(0, '#78c96b'); grass.addColorStop(0.45, '#4aa348'); grass.addColorStop(1, '#2f7d32')
      x.fillStyle = grass; x.fillRect(0, hor, W, H - hor)
      const pb = (H - hor) / (gy - hor), p0 = 0.006
      const yAt = (p: number) => hor + (gy - hor) * p, xAt = (o: number, p: number) => cx + o * lw * p
      const poly = (o1: number, o2: number, col: string) => {
        x.fillStyle = col; x.beginPath()
        x.moveTo(xAt(o1, p0), yAt(p0)); x.lineTo(xAt(o2, p0), yAt(p0)); x.lineTo(xAt(o2, pb), H); x.lineTo(xAt(o1, pb), H); x.fill()
      }
      for (const sd of [-1, 1]) {
        const a = (o1: number, o2: number, col: string) => (sd < 0 ? poly(-o2, -o1, col) : poly(o1, o2, col))
        a(2.1, 3.6, '#948978'); a(2.52, 2.6, '#cbd5e1'); a(3.12, 3.2, '#cbd5e1'); a(1.62, 2.1, '#e2ddd2'); a(1.5, 1.62, '#f8fafc')
      }
      poly(-1.5, 1.5, '#3b4559')
      poly(-1.42, 1.42, '#445066')
      geo.bg = b
      const f = ctx.createLinearGradient(0, hor, 0, hor + (H - hor) * 0.22); f.addColorStop(0, 'rgba(223,244,255,.95)'); f.addColorStop(1, 'rgba(223,244,255,0)')
      geo.fog = f
    }
    const fit = () => {
      const W = el.clientWidth || 360, H = el.clientHeight || 400, dpr = window.devicePixelRatio || 1
      const scale = clamp(Math.min(dpr, Math.sqrt(850000 / (W * H))), 0.6, 2) // batasi jumlah piksel supaya tetap lancar di layar besar
      c.width = Math.round(W * scale); c.height = Math.round(H * scale)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      geo = { W, H, cx: W / 2, hor: H * 0.26, gy: H * 0.84, lw: Math.min(W * 0.3, H * 0.36), bg: null, fog: null }
      buildBg()
    }

    const chFar = (k: number, sd: number) => (hash(k * 17 + sd) < 0.2 ? sp.board[Math.floor(hash(k * 5 + sd) * 6)] : sp.bld[Math.floor(hash(k * 11 + sd * 5) * sp.bld.length)])
    const chBld = (k: number, sd: number) => sp.bld[Math.floor(hash(k * 7 + sd * 3 + 1) * sp.bld.length)]
    const chFlora = (k: number, sd: number) => { const h = hash(k * 13 + sd * 3); return h < 0.3 ? sp.tree[0] : h < 0.5 ? sp.tree[1] : h < 0.72 ? sp.palm : sp.bush }
    const chLamp = (k: number) => (k % 2 === 0 ? sp.lamp : sp.flag)

    const draw = () => {
      const { W, H, cx, hor, gy, lw } = geo
      if (!geo.bg) return
      const yAt = (p: number) => hor + (gy - hor) * p
      const xAt = (o: number, p: number) => cx + o * lw * p
      const pb = (H - hor) / (gy - hor), zlo = F / pb - F, off = s.dist % 12
      ctx.save()
      if (s.shake > 0) ctx.translate((Math.random() - 0.5) * s.shake * 14, (Math.random() - 0.5) * s.shake * 10)
      ctx.drawImage(geo.bg, 0, 0, W, H)
      // awan, burung, balon udara
      for (let i = 0; i < 4; i++) {
        const m = W * 1.3, x = ((((i * 0.31 * W + W * 1.2 - s.t * (6 + i * 3)) % m) + m) % m) - 60
        ctx.drawImage(sp.cloud[i % 3], x, hor * (0.1 + (i % 2) * 0.3), 120 + i * 14, 50)
      }
      ctx.drawImage(sp.balloon.img, (((s.t * 9 + W * 0.35) % (W + 200)) + W + 200) % (W + 200) - 100, hor * 0.5, Math.min(72, lw * 0.5), Math.min(72, lw * 0.5))
      ctx.strokeStyle = '#2d3748'; ctx.lineWidth = 2; ctx.lineCap = 'round'
      for (let i = 0; i < 3; i++) {
        const bx = ((s.t * (30 + i * 12) + i * 330) % (W + 120)) - 60, by = hor * (0.22 + i * 0.12) + Math.sin(s.t * 2 + i) * 6, fl = Math.sin(s.t * 14 + i * 2) * 5
        ctx.beginPath(); ctx.moveTo(bx - 9, by); ctx.quadraticCurveTo(bx - 4, by - 5 - fl, bx, by); ctx.quadraticCurveTo(bx + 4, by - 5 - fl, bx + 9, by); ctx.stroke()
      }
      // pita gerak di jalan (memberi rasa kecepatan)
      const bands = (col: string, o1: number, o2: number, odd: number, mirror: boolean, shorten = 0) => {
        ctx.fillStyle = col; ctx.beginPath()
        for (let zs = -off - 12; zs < FAR + 6; zs += 6) {
          const idx = Math.floor((s.dist + zs) / 6)
          if ((((idx % 2) + 2) % 2) !== odd) continue
          const a = Math.max(zs, zlo), b = zs + 6 - shorten
          if (b <= a) continue
          const pa = Math.min(pb, P(a)), pc = P(b)
          if (pa <= pc) continue
          for (const sd of mirror ? [-1, 1] : [1]) {
            const q1 = sd < 0 ? -o2 : o1, q2 = sd < 0 ? -o1 : o2
            ctx.moveTo(xAt(q1, pa), yAt(pa)); ctx.lineTo(xAt(q2, pa), yAt(pa)); ctx.lineTo(xAt(q2, pc), yAt(pc)); ctx.lineTo(xAt(q1, pc), yAt(pc)); ctx.closePath()
          }
        }
        ctx.fill()
      }
      bands('rgba(255,255,255,.07)', -1.5, 1.5, 1, false)
      bands('rgba(255,255,255,.07)', 3.6, 70, 1, true)
      bands('rgba(0,0,0,.07)', 1.62, 2.1, 1, true)
      bands('rgba(90,60,30,.4)', 2.45, 3.3, 1, true)
      bands('#ff6b6b', 1.5, 1.62, 1, true)
      bands('rgba(255,255,255,.85)', 0.48, 0.52, 0, true, 1.2)
      ctx.fillStyle = geo.fog!; ctx.fillRect(0, hor, W, (H - hor) * 0.22)

      // pemandangan kiri-kanan: 4 baris gedung, pohon, lampu, dan bendera
      const row = (offs: number, spacing: number, jit: number, choose: (k: number, sd: number) => Spr, phase = 0) => {
        const k0 = Math.floor((s.dist + phase + FAR) / spacing), k1 = Math.ceil((s.dist + phase - 4) / spacing)
        for (let k = k0; k >= k1; k--) {
          const z = k * spacing - s.dist - phase, p = P(z)
          if (lw * p < 3) continue
          const y = yAt(p)
          ctx.globalAlpha = z > FAR - 35 ? clamp((FAR - z) / 35, 0, 1) : 1
          for (let sd = -1; sd <= 1; sd += 2) {
            const spr = choose(k, sd), o = (offs + hash(k * 3 + sd) * jit) * sd
            const x = cx + o * lw * p, dw = spr.w * lw * p, dh = spr.h * lw * p
            if (x + dw / 2 < 0 || x - dw / 2 > W) continue
            ctx.drawImage(spr.img, x - dw / 2, y - dh, dw, dh)
          }
        }
        ctx.globalAlpha = 1
      }
      row(10.6, 10, 1.6, chFar, 3)
      row(7.9, 8, 1.2, chFar)
      row(5.6, 6.5, 0.8, chBld, 2)
      row(4.4, 5, 0.5, chFlora, 1)
      row(1.95, 14, 0, (k) => chLamp(k))
      // kereta yang melintas di sisi jalan
      for (const tr of s.trains) {
        if (tr.z > FAR || tr.z < -5) continue
        const spr = sp.train[tr.col], p = P(tr.z), dw = spr.w * lw * p, dh = spr.h * lw * p
        ctx.globalAlpha = clamp((FAR - tr.z) / 35, 0, 1)
        ctx.drawImage(spr.img, xAt(tr.side * 2.85, p) - dw / 2, yAt(p) - dh, dw, dh)
        ctx.globalAlpha = 1
      }

      // objek di jalan, dari jauh ke dekat
      const gt = s.gate
      const drawGate = (gg: Gate) => {
        const p = P(gg.z), S = lw * p, gyy = yAt(p)
        ctx.globalAlpha = clamp((FAR - gg.z) / 45, 0, 1) * (gg.z < 0 ? clamp(1 + gg.z / 2.5, 0, 1) : 1)
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
        for (let ln = 0; ln < 3; ln++) {
          const x = xAt(ln - 1, p), w = S * 0.92, h = S * 0.8, top = gyy - S * 1.45, bot = top + h
          const right = gg.done && ln === gg.q.ans, bad = gg.done && ln === gg.pick && ln !== gg.q.ans
          ctx.fillStyle = '#e8eef7'; ctx.fillRect(x - w / 2 + S * 0.02, bot, S * 0.07, gyy - bot); ctx.fillRect(x + w / 2 - S * 0.09, bot, S * 0.07, gyy - bot)
          ctx.fillStyle = gg.done ? (right ? '#2fbf5b' : bad ? '#e0524d' : '#8892a6') : LANE_COL[ln]
          ctx.strokeStyle = right ? '#fff7a8' : '#fff'; ctx.lineWidth = Math.max(1, S * 0.045)
          ctx.beginPath(); ctx.roundRect(x - w / 2, top, w, h, S * 0.12); ctx.fill(); ctx.stroke()
          const fs = S * gg.k[ln]
          if (fs >= 7) { ctx.fillStyle = '#fff'; ctx.font = `800 ${fs}px ${FONT}`; ctx.fillText(gg.q.opts[ln], x, top + h / 2 + fs * 0.04) }
        }
        ctx.globalAlpha = 1
      }
      const drawItem = (it: Item) => {
        const p = P(it.z), S = lw * p, x = xAt(it.lane - 1, p), y = yAt(p)
        ctx.globalAlpha = clamp((FAR - it.z) / 40, 0, 1)
        if (it.k === 'coin') {
          const wob = Math.abs(Math.cos(s.t * 5 + it.z)), r = S * 0.2
          ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, 7); ctx.fill()
          ctx.fillStyle = '#ffc43d'; ctx.strokeStyle = '#d08a00'; ctx.lineWidth = Math.max(1, S * 0.03)
          ctx.beginPath(); ctx.ellipse(x, y - S * 0.42, Math.max(1, r * wob), r, 0, 0, 7); ctx.fill(); ctx.stroke()
        } else {
          const w = S * 0.86, h = S * 0.38
          ctx.fillStyle = '#6b5a4a'; ctx.fillRect(x - w / 2 + S * 0.04, y - h, S * 0.07, h); ctx.fillRect(x + w / 2 - S * 0.11, y - h, S * 0.07, h)
          ctx.fillStyle = '#fff'; ctx.fillRect(x - w / 2, y - h, w, h * 0.55)
          ctx.fillStyle = '#e0524d'
          for (let i = 0; i < 5; i += 2) ctx.fillRect(x - w / 2 + (w / 5) * i, y - h, w / 5, h * 0.55)
        }
        ctx.globalAlpha = 1
      }
      if (gt && gt.z > 0 && gt.z < FAR) drawGate(gt)
      for (let i = s.items.length - 1; i >= 0; i--) { const it = s.items[i]; if (it.z > 0 && it.z < FAR) drawItem(it) }
      // karakter
      const hx = xAt(s.px - 1, 1), u = Math.min(lw * 1.25, H * 0.3)
      if (!(s.inv > 0 && Math.floor(s.t * 14) % 2 === 0)) drawHero(ctx, hero, hx, gy, u, s.phase === 'over' ? 0.2 : s.t, clamp((s.lane - s.px) * 0.35, -0.4, 0.4), s.jy)
      if (gt && gt.z <= 0 && gt.z > -3) drawGate(gt)
      for (let i = s.items.length - 1; i >= 0; i--) { const it = s.items[i]; if (it.z <= 0 && it.z > -1) drawItem(it) }
      // percikan bintang
      for (const p of s.parts) { ctx.globalAlpha = clamp(p.life, 0, 1); ctx.drawImage(sp.star.img, p.x - 11, p.y - 11, 22, 22) }
      ctx.globalAlpha = 1
      if (s.flash > 0) { ctx.fillStyle = `rgba(255,60,60,${s.flash * 0.45})`; ctx.fillRect(-20, -20, W + 40, H + 40) }
      ctx.restore()
    }

    fit()
    const ro = new ResizeObserver(fit); ro.observe(el)
    let last = performance.now(), raf = 0
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      if (!pausedRef.current) { update(dt); draw() }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && g.current.phase !== 'over') { setPaused(p => !p); e.preventDefault(); return }
      if (pausedRef.current) return
      const k = e.key.toLowerCase(), A = goRef.current
      if (k === 'arrowleft' || k === 'a') { A.go(g.current.lane - 1); e.preventDefault() }
      else if (k === 'arrowright' || k === 'd') { A.go(g.current.lane + 1); e.preventDefault() }
      else if (k === 'arrowup' || k === 'w' || k === ' ') { A.jump(); e.preventDefault() }
      else if (k === '1' || k === '2' || k === '3') A.go(Number(k) - 1)
    }
    window.addEventListener('keydown', key)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', key); music.current?.stop(); music.current = null }
    // eslint-disable-next-line
  }, [])

  // Geser: kiri/kanan pindah jalur, atas = lompat. Ketuk jalur = pindah ke jalur itu.
  const start = useRef<{ x: number; y: number } | null>(null)
  const onDown = (e: React.PointerEvent) => { start.current = { x: e.clientX, y: e.clientY }; audioCtx() }
  const onUp = (e: React.PointerEvent) => {
    const a = start.current; start.current = null; if (!a) return
    const dx = e.clientX - a.x, dy = e.clientY - a.y
    if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy)) go(g.current.lane + (dx > 0 ? 1 : -1))
    else if (dy < -28) jump()
    else if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
      const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
      go(Math.floor(((e.clientX - r.left) / r.width) * 3))
    }
  }

  const s = g.current
  const q = s.gate?.q
  const over = s.phase === 'over'
  const stars = s.hurt === 0 ? 3 : s.hurt === 1 ? 2 : 1
  const nowLane = clamp(Math.round(s.lane), 0, 2)
  return (
    <div className="game rq">
      <div className="gtop">
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}><button className="btn ghost" onClick={onQuit}>‹ Keluar</button>{!over && <PauseButton onClick={() => setPaused(true)} />}</div>
        <span className="score">Skor {s.score}</span>
        <span className="score">{level ? `Level ${level} · ` : ''}Soal {Math.min(s.round || 1, total)}/{total}</span>
        <span className="score">{s.lives > 0 ? '❤️'.repeat(s.lives) : '💔'}</span>
        <button className="btn ghost rqaud" onClick={toggleAudio} aria-pressed={audio} aria-label={audio ? 'Matikan musik' : 'Nyalakan musik'}>{audio ? '🎵' : '🔇'}</button>
      </div>
      <div className="rqq" aria-live="polite">
        {q ? (<div><span className="rqtag">{q.tag}</span><b>{q.text}</b></div>) : <b>Bersiap...</b>}
      </div>
      <div className="rqopts">
        {[0, 1, 2].map(i => {
          const gt = s.gate
          const st = gt?.done ? (i === gt.q.ans ? ' ok' : i === gt.pick ? ' bad' : ' dim') : ''
          return (
            <button key={i} className={'rqchip' + (nowLane === i && !gt?.done ? ' on' : '') + st} style={{ ['--c' as string]: LANE_COL[i] }}
              onClick={() => go(i)} aria-label={`Jalur ${i + 1}: ${q?.opts[i] ?? ''}`} disabled={!q || over}>
              {q?.opts[i] ?? '…'}
            </button>
          )
        })}
      </div>
      <div ref={box} className="field rqfield">
        <canvas ref={cv} className="rqcv" onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { start.current = null }} aria-label="Arena lari" />
        {s.phase === 'ready' && <div className="rqcount" aria-live="assertive">{s.count > 0 ? s.count : 'LARI!'}</div>}
        {s.fb && !over && <div className={'rqfb ' + (s.fb.ok ? 'ok' : 'bad')}>{s.fb.text}{s.fb.sub && <small>{s.fb.sub}</small>}</div>}
        {L.hurdles > 0 && !over && <button className="rqjump" onClick={jump} aria-label="Lompat">⬆</button>}
        {over && (
          <div className="rqres"><div className="sheet res">
            <div className="big">{s.won ? '⭐'.repeat(stars) : '💪'}</div>
            <h2>{s.won ? (level ? `Level ${level} selesai!` : 'Hebat sekali!') : 'Ayo coba lagi!'}</h2>
            <p>Skor {s.score} · +{s.score} XP · +{Math.floor(s.score / 5)} 🪙 · benar {s.correct}/{total} · koin {s.coins}</p>
            <div className="lvactions">
              {s.won && level && level < MAX_LEVEL && <button className="btn" onClick={onNextLevel}>Level {level + 1} ▶</button>}
              <button className={s.won && level ? 'btn ghost' : 'btn'} onClick={onAgain}>{level ? 'Ulangi level' : 'Main lagi'}</button>
              <button className="btn ghost" onClick={onQuit}>{level ? 'Pilih level' : 'Kembali ke peta'}</button>
            </div>
          </div></div>
        )}
      </div>
      <PauseModal
        open={paused && !over}
        title="Lari Kuis Nusantara"
        subtitle={`${level ? `Level ${level} · ` : ''}Soal ${Math.min(s.round || 1, total)}/${total} · Skor ${s.score}`}
        goal="Menguji kecepatan pemahaman bacaan dan pengetahuan umum Nusantara sambil menjaga konsentrasi."
        onResume={() => setPaused(false)}
        onRestart={onAgain}
        onQuit={onQuit}
        muted={!audio}
        onToggleMute={toggleAudio}
      />
    </div>
  )
}
