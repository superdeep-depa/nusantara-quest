import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { ISLANDS } from './data'
import { makeRaka } from './raka'

type P = { xp: number; onPick: (i: number) => void; onRainbow: () => void; onMascot: () => void; msg: string; low: boolean }

const seeded = (a: number) => () => {
  a |= 0
  a = (a + 0x6d2b79f5) | 0
  let t = Math.imul(a ^ (a >>> 15), 1 | a)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

function createSkyTexture() {
  const c = document.createElement('canvas')
  c.width = 32
  c.height = 512
  const ctx = c.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, 0, 512)
  g.addColorStop(0.0, '#5a9ec4')
  g.addColorStop(0.32, '#8cc5de')
  g.addColorStop(0.62, '#c8e6ec')
  g.addColorStop(0.84, '#eef6e8')
  g.addColorStop(1.0, '#fff2d6')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 32, 512)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createSandTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#efd79b'
  ctx.fillRect(0, 0, 128, 128)
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(186, 148, 82, 0.25)' : 'rgba(255, 250, 232, 0.35)'
    ctx.fillRect((i * 37) % 128, (i * 73) % 128, 2, 2)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 3)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createGrassTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#589e47'
  ctx.fillRect(0, 0, 128, 128)
  for (let i = 0; i < 750; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(42, 98, 36, 0.26)' : 'rgba(164, 214, 114, 0.24)'
    ctx.fillRect((i * 53) % 128, (i * 29) % 128, 2, 4)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 3)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createStoneTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#8b857c'
  ctx.fillRect(0, 0, 128, 128)
  ctx.strokeStyle = 'rgba(58, 54, 49, 0.38)'
  ctx.lineWidth = 2
  for (let y = 0; y < 128; y += 16) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(128, y)
    ctx.stroke()
    const offset = (y / 16) % 2 === 0 ? 0 : 16
    for (let x = offset; x < 128; x += 32) {
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x, y + 16)
      ctx.stroke()
    }
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 2)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export default function MapScene({ xp, onPick, onRainbow, onMascot, msg, low }: P) {
  const cvRef = useRef<HTMLCanvasElement>(null)
  const labRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLDivElement>(null)
  const cb = useRef({ onRainbow, onMascot, msg })
  cb.current = { onRainbow, onMascot, msg }

  useEffect(() => {
    const cv = cvRef.current!, labBox = labRef.current!, hint = hintRef.current!
    const R = new THREE.WebGLRenderer({ canvas: cv, antialias: !low, alpha: false, powerPreference: 'high-performance' })
    R.setPixelRatio(low ? 1 : Math.min(devicePixelRatio, 2))
    R.toneMapping = THREE.ACESFilmicToneMapping
    R.toneMappingExposure = 1.06
    R.shadowMap.enabled = !low
    R.shadowMap.type = THREE.PCFSoftShadowMap

    const S = new THREE.Scene()
    S.background = createSkyTexture()
    S.fog = new THREE.FogExp2(0xb8dfe6, 0.0072)

    const C = new THREE.PerspectiveCamera(46, 1, 0.1, 300)

    // Pencahayaan hangat keemasan khas kepulauan tropis Indonesia
    const hemi = new THREE.HemisphereLight(0xf4fbff, 0x1d788c, 0.96)
    S.add(hemi)

    const sun = new THREE.DirectionalLight(0xfff0d4, 1.6)
    sun.position.set(18, 28, 16)
    if (!low) {
      sun.castShadow = true
      sun.shadow.mapSize.set(1024, 1024)
      sun.shadow.camera.near = 4
      sun.shadow.camera.far = 90
      const d = 28
      sun.shadow.camera.left = -d
      sun.shadow.camera.right = d
      sun.shadow.camera.top = d
      sun.shadow.camera.bottom = -d
      sun.shadow.bias = -0.0005
    }
    S.add(sun)

    const rim = new THREE.DirectionalLight(0x7dd3fc, 0.45)
    rim.position.set(-16, 10, -18)
    S.add(rim)

    const std = (c: number, roughness = 0.72, metalness = 0.04, map?: THREE.Texture) =>
      new THREE.MeshStandardMaterial({ color: c, roughness, metalness, map })

    const sandTex = createSandTexture()
    const grassTex = createGrassTexture()
    const stoneTex = createStoneTexture()
    const andesite = std(0x888279, 0.88, 0.05, stoneTex)
    const andesiteDark = std(0x666058, 0.9, 0.06, stoneTex)

    // Lautan Nusantara biru-toska dengan gelombang lembut
    const oceanGeo = new THREE.PlaneGeometry(300, 300, low ? 32 : 76, low ? 32 : 76)
    oceanGeo.rotateX(-Math.PI / 2)
    const oceanPos = oceanGeo.attributes.position as THREE.BufferAttribute
    const oceanBaseY = new Float32Array(oceanPos.count)
    for (let i = 0; i < oceanPos.count; i++) oceanBaseY[i] = oceanPos.getY(i)
    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0x1c8eb0,
      roughness: 0.24,
      metalness: 0.12,
    })
    const ocean = new THREE.Mesh(oceanGeo, oceanMat)
    ocean.position.y = -0.28
    ocean.receiveShadow = !low
    S.add(ocean)

    // Laguna toska jernih di sekitar kepulauan utama
    const lagoon = new THREE.Mesh(
      new THREE.CircleGeometry(23, 56),
      new THREE.MeshBasicMaterial({ color: 0x45b8cc, transparent: true, opacity: 0.34 })
    )
    lagoon.rotation.x = -Math.PI / 2
    lagoon.position.y = -0.24
    S.add(lagoon)

    // Latar belakang gunung berapi & perbukitan hijau berkabut khas Nusantara
    const bg = new THREE.Group()
    S.add(bg)
    ;[
      [-74, 24, -124, 0x6f9687],
      [-26, 33, -134, 0x5c8477], // Gunung kerucut tinggi (seperti Semeru/Rinjani)
      [14, 21, -120, 0x6d9986],  // Kaldera dataran tinggi (seperti Bromo/Tengger)
      [56, 27, -128, 0x5f897a],
      [96, 22, -118, 0x769f8f],
    ].forEach(([x, r, z, col], idx) => {
      const h = new THREE.Mesh(
        new THREE.ConeGeometry(r * 1.65, idx === 2 ? r * 0.85 : r * 1.25, 28),
        std(col, 0.92, 0)
      )
      h.position.set(x, r * 0.34 - 1.5, z)
      bg.add(h)
      if (idx === 1 || idx === 3) {
        // Kawah puncak gunung
        const crater = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.16, r * 0.24, 1.4, 16), std(0x88a89a, 0.9, 0))
        crater.position.set(x, r * 0.92 - 1.5, z)
        bg.add(crater)
      }
    })

    // Sawah terasering hijau di kaki bukit jauh (seperti di kanan atas ilustrasi)
    const terraceIsland = new THREE.Group()
    terraceIsland.position.set(34, -0.15, -42)
    for (let t = 0; t < 4; t++) {
      const step = new THREE.Mesh(
        new THREE.CylinderGeometry(7.5 - t * 1.4, 8.2 - t * 1.4, 0.55, 20),
        std(t % 2 === 0 ? 0x6ba649 : 0x7eb856, 0.84, 0.02, grassTex)
      )
      step.position.y = t * 0.45
      terraceIsland.add(step)
    }
    bg.add(terraceIsland)

    const clouds: THREE.Group[] = []
    for (let k = 0; k < 8; k++) {
      const c = new THREE.Group()
      const m = new THREE.MeshStandardMaterial({ color: 0xfffdf8, roughness: 0.92, metalness: 0, emissive: 0xe6f2f5, emissiveIntensity: 0.22 })
      ;[
        [0, 0, 1.15],
        [1.1, -0.12, 0.9],
        [-1.1, -0.15, 0.85],
        [0.45, 0.55, 0.8],
        [-0.4, 0.45, 0.72],
      ].forEach(([x, y, s]) => {
        const o = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 12), m)
        o.position.set(x * 1.1, y, 0)
        o.scale.setScalar(s)
        c.add(o)
      })
      c.position.set(-78 + k * 23, 14 + (k % 3) * 3.0, -56 - (k % 2) * 16)
      c.scale.setScalar(2.1 + (k % 3) * 0.5)
      bg.add(c)
      clouds.push(c)
    }

    const foamRings: THREE.Mesh[] = []

    const addPalmTree = (parent: THREE.Object3D, x: number, y: number, z: number, scale = 1, lean = 0.16) => {
      const palm = new THREE.Group()
      palm.position.set(x, y, z)
      palm.scale.setScalar(scale)
      const trunkMat = std(0x7c4d2b, 0.88, 0.02)
      for (let seg = 0; seg < 4; seg++) {
        const piece = new THREE.Mesh(new THREE.CylinderGeometry(0.065 - seg * 0.008, 0.085 - seg * 0.008, 0.36, 8), trunkMat)
        piece.position.set(Math.sin(seg * lean) * 0.14, 0.18 + seg * 0.32, 0)
        piece.rotation.z = -seg * lean * 0.55
        piece.castShadow = !low
        palm.add(piece)
      }
      const crownX = Math.sin(3 * lean) * 0.18
      const crownY = 1.32
      const nutMat = std(0x4d3319, 0.7, 0.05)
      for (let n = 0; n < 3; n++) {
        const nut = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), nutMat)
        nut.position.set(crownX + Math.cos(n * 2.1) * 0.09, crownY - 0.06, Math.sin(n * 2.1) * 0.09)
        palm.add(nut)
      }
      const frondMat = new THREE.MeshStandardMaterial({ color: 0x378c36, roughness: 0.65, side: THREE.DoubleSide })
      for (let f = 0; f < 6; f++) {
        const frond = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.26, 4, 1), frondMat)
        const ang = (f / 6) * Math.PI * 2 + 0.3
        frond.position.set(crownX + Math.cos(ang) * 0.42, crownY + 0.04, Math.sin(ang) * 0.42)
        frond.rotation.y = -ang
        frond.rotation.z = -0.38
        frond.castShadow = !low
        palm.add(frond)
      }
      parent.add(palm)
    }

    // Bendera Merah Putih berkibar
    const addMerahPutihFlag = (parent: THREE.Object3D, x: number, y: number, z: number, height = 1.95) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, height, 8), std(0xf8fafc, 0.4, 0.3))
      pole.position.set(x, y + height / 2, z)
      pole.castShadow = !low
      const topFinial = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), std(0xf59e0b, 0.35, 0.6))
      topFinial.position.set(x, y + height + 0.04, z)
      const redCloth = new THREE.Mesh(
        new THREE.PlaneGeometry(0.76, 0.22, 6, 1),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55, side: THREE.DoubleSide })
      )
      redCloth.position.set(x + 0.38, y + height - 0.14, z)
      redCloth.castShadow = !low
      const whiteCloth = new THREE.Mesh(
        new THREE.PlaneGeometry(0.76, 0.22, 6, 1),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, side: THREE.DoubleSide })
      )
      whiteCloth.position.set(x + 0.38, y + height - 0.36, z)
      whiteCloth.castShadow = !low
      parent.add(pole, topFinial, redCloth, whiteCloth)
    }

    // Penjor Bali melengkung dengan janur kuning-merah di sisi pelangi
    const addPenjor = (parent: THREE.Object3D, x: number, y: number, z: number, dir = 1) => {
      const pj = new THREE.Group()
      pj.position.set(x, y, z)
      const bamboo = std(0xd97706, 0.65, 0.05)
      const segs = 7
      for (let s = 0; s < segs; s++) {
        const t = s / segs
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.035 - t * 0.02, 0.042 - t * 0.02, 0.42, 6), bamboo)
        seg.position.set(dir * Math.pow(t, 1.7) * 0.65, s * 0.36 + 0.2, 0)
        seg.rotation.z = -dir * t * 0.95
        pj.add(seg)
      }
      const banner = new THREE.Mesh(
        new THREE.PlaneGeometry(0.24, 1.25),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.15, side: THREE.DoubleSide })
      )
      banner.position.set(dir * 0.52, 1.65, 0)
      banner.rotation.z = -dir * 0.18
      const tassel = new THREE.Mesh(
        new THREE.PlaneGeometry(0.2, 0.45),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, side: THREE.DoubleSide })
      )
      tassel.position.set(dir * 0.58, 0.9, 0)
      pj.add(banner, tassel)
      parent.add(pj)
    }

    // Candi Bentar (Gapura terbelah khas Nusantara)
    const addCandiBentar = (parent: THREE.Object3D, x: number, y: number, z: number, scale = 1, rotY = 0) => {
      const gp = new THREE.Group()
      gp.position.set(x, y, z)
      gp.rotation.y = rotY
      gp.scale.setScalar(scale)
      ;[-0.36, 0.36].forEach(sx => {
        const wing = new THREE.Group()
        wing.position.set(sx, 0, 0)
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.34), andesite)
        base.position.y = 0.17
        base.castShadow = !low
        const mid = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.28), andesiteDark)
        mid.position.y = 0.51
        mid.castShadow = !low
        const top = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 4), andesite)
        top.position.y = 0.88
        top.rotation.y = Math.PI / 4
        top.castShadow = !low
        wing.add(base, mid, top)
        gp.add(wing)
      })
      parent.add(gp)
    }

    // Kompleks Candi Borobudur / Prambanan berundak (untuk Puncak Literasi & Kepulauan Misteri)
    const addBorobudurTemple = (parent: THREE.Object3D, x: number, y: number, z: number, scale = 1, rotY = 0) => {
      const c = new THREE.Group()
      c.position.set(x, y, z)
      c.rotation.y = rotY
      c.scale.setScalar(scale)
      // 3 teras persegi berundak
      ;[
        [1.55, 0.22, 0.11, andesite],
        [1.22, 0.22, 0.33, andesiteDark],
        [0.92, 0.22, 0.55, andesite],
      ].forEach(([w, h, py, mat]) => {
        const tier = new THREE.Mesh(new THREE.BoxGeometry(w as number, h as number, w as number), mat as THREE.Material)
        tier.position.y = py as number
        tier.castShadow = !low
        tier.receiveShadow = !low
        c.add(tier)
      })
      // Teras melingkar atas + stupa induk
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.16, 16), andesiteDark)
      ring.position.y = 0.74
      const mainStupa = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.46, 12), andesite)
      mainStupa.position.y = 1.04
      mainStupa.castShadow = !low
      const pinnacle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.05, 0.22, 8), std(0xd97706, 0.4, 0.4))
      pinnacle.position.y = 1.34
      c.add(ring, mainStupa, pinnacle)
      // Stupa-stupa kecil di sudut
      ;[
        [-0.38, -0.38],
        [0.38, -0.38],
        [-0.38, 0.38],
        [0.38, 0.38],
      ].forEach(([sx, sz]) => {
        const st = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 8), andesiteDark)
        st.position.set(sx, 0.76, sz)
        c.add(st)
      })
      parent.add(c)
    }

    // Rumah Adat Joglo / Limasan (untuk Pulau Huruf & pulau kecil)
    const addJogloHouse = (parent: THREE.Object3D, x: number, y: number, z: number, rotY: number, roofColor = 0xa84b24) => {
      const h = new THREE.Group()
      h.position.set(x, y, z)
      h.rotation.y = rotY
      const wood = std(0x6b3e21, 0.85, 0.04)
      ;[
        [-0.26, -0.22],
        [0.26, -0.22],
        [-0.26, 0.22],
        [0.26, 0.22],
      ].forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.26, 6), wood)
        post.position.set(px, 0.13, pz)
        h.add(post)
      })
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 0.56), std(0xf2dfb8, 0.8, 0.02))
      wall.position.y = 0.4
      wall.castShadow = !low
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.24, 0.02), std(0x5a3219, 0.8, 0.05))
      door.position.set(0, 0.34, 0.285)
      const roofLower = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.28, 4), std(roofColor, 0.72, 0.06))
      roofLower.position.y = 0.72
      roofLower.rotation.y = Math.PI / 4
      roofLower.castShadow = !low
      const roofUpper = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.24, 4), std(0x7c2d12, 0.7, 0.08))
      roofUpper.position.y = 0.92
      roofUpper.rotation.y = Math.PI / 4
      roofUpper.castShadow = !low
      h.add(wall, door, roofLower, roofUpper)
      parent.add(h)
    }

    // Rumah Gadang / Tongkonan beratap tanduk melengkung (untuk Arena Argumentasi)
    const addRumahGadang = (parent: THREE.Object3D, x: number, y: number, z: number, rotY = 0) => {
      const h = new THREE.Group()
      h.position.set(x, y, z)
      h.rotation.y = rotY
      const wood = std(0x5c3419, 0.85, 0.05)
      for (const px of [-0.34, 0, 0.34]) {
        for (const pz of [-0.18, 0.18]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.3, 6), wood)
          post.position.set(px, 0.15, pz)
          h.add(post)
        }
      }
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.36, 0.46), std(0x783f1d, 0.78, 0.06))
      body.position.y = 0.46
      body.castShadow = !low
      // Atap gonjong / tanduk melengkung di kedua ujung
      const roofMid = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.56), std(0x3b2313, 0.75, 0.08))
      roofMid.position.y = 0.72
      const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.52, 4), std(0x29180d, 0.72, 0.1))
      hornL.position.set(-0.44, 0.88, 0)
      hornL.rotation.set(0, Math.PI / 4, 0.48)
      const hornR = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.52, 4), std(0x29180d, 0.72, 0.1))
      hornR.position.set(0.44, 0.88, 0)
      hornR.rotation.set(0, Math.PI / 4, -0.48)
      h.add(body, roofMid, hornL, hornR)
      parent.add(h)
    }

    // 4 Pulau Utama sesuai komposisi visual ilustrasi Nusantara
    const groups: THREE.Group[] = []
    const labs: HTMLElement[] = []
    ISLANDS.forEach((it, i) => {
      const sr = seeded(i * 131 + 7)
      const r = (a: number, b: number) => a + sr() * (b - a)
      const ok = xp >= it.need
      const g = new THREE.Group()
      g.position.set(it.x, 0, it.z)

      const seg = 20
      const rad = i === 1 || i === 3 ? 2.48 : 2.25
      const body = new THREE.Group()
      body.scale.set(1.06, 1, 0.96)
      g.add(body)

      // Pantai pasir emas lembut
      const beach = new THREE.Mesh(new THREE.CylinderGeometry(rad * 1.08, rad * 1.2, 0.34, seg), std(0xf1d99a, 0.86, 0.02, sandTex))
      beach.position.y = -0.06
      beach.receiveShadow = !low
      beach.castShadow = !low

      // Daratan rumput hijau tropis
      const grass = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.9, rad * 1.0, 0.42, seg), std(0x5da449, 0.8, 0.02, grassTex))
      grass.position.y = 0.16
      grass.receiveShadow = !low
      grass.castShadow = !low

      // Bukit berundak di sisi pulau
      const hill = new THREE.Mesh(new THREE.SphereGeometry(rad * 0.58, 16, 12), std(0x4f913d, 0.82, 0.02, grassTex))
      hill.scale.set(1.18, 0.58, 0.95)
      hill.position.set(-rad * 0.2, 0.36, -rad * 0.16)
      hill.receiveShadow = !low
      hill.castShadow = !low

      const rock = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.94, 2.3, 12), std(0x636e72, 0.92, 0.04))
      rock.rotation.x = Math.PI
      rock.position.y = -1.35

      body.add(beach, grass, hill, rock)

      // Cincin buih ombak lembut
      const foam = new THREE.Mesh(
        new THREE.RingGeometry(rad * 1.15, rad * 1.28, 36),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
      )
      foam.rotation.x = -Math.PI / 2
      foam.position.y = -0.22
      g.add(foam)
      foamRings.push(foam)

      // Dermaga kayu & tangga batu menuju pusat kepulauan
      const toCenter = Math.atan2(-it.z, -it.x)
      const pier = new THREE.Group()
      pier.rotation.y = -toCenter
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.44), std(0x8c5830, 0.85, 0.04))
      plank.position.set(rad * 1.05, 0.05, 0)
      plank.castShadow = !low
      pier.add(plank)
      ;[rad * 0.85, rad * 1.38].forEach(px => {
        ;[-0.17, 0.17].forEach(pz => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.55, 6), std(0x5c361a, 0.9, 0.02))
          post.position.set(px, -0.14, pz)
          pier.add(post)
        })
      })
      g.add(pier)

      // Landmark khas tiap pulau sesuai gambar referensi:
      if (i === 0) {
        // Pulau Huruf: Rumah Joglo beratap terakota, bendera Merah Putih, pohon kelapa
        addJogloHouse(g, 0.15, 0.36, 0.05, 0.3, 0xb85028)
        addMerahPutihFlag(g, -0.78, 0.36, 0.25, 1.85)
        addPalmTree(g, -0.45, 0.36, -0.45, 0.95, 0.15)
        addPalmTree(g, 0.85, 0.36, -0.35, 0.9, 0.18)
        addPalmTree(g, 0.75, 0.36, 0.58, 0.82, 0.14)
      } else if (i === 1) {
        // Kepulauan Misteri (kanan depan): Kompleks Pura/Candi berpagar batu, Candi Bentar, Bale jerami, bendera Merah Putih
        const wallMat = andesite
        const wBack = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.32, 0.14), wallMat)
        wBack.position.set(0, 0.52, -0.95)
        const wLeft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 1.8), wallMat)
        wLeft.position.set(-0.98, 0.52, -0.05)
        const wRight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 1.8), wallMat)
        wRight.position.set(0.98, 0.52, -0.05)
        g.add(wBack, wLeft, wRight)
        addCandiBentar(g, -0.55, 0.36, 0.82, 0.85, -0.35)
        addBorobudurTemple(g, -0.25, 0.36, -0.25, 0.72, 0.2)
        addJogloHouse(g, 0.52, 0.36, 0.12, -0.3, 0xc49a45)
        addMerahPutihFlag(g, -0.82, 0.36, -0.45, 1.95)
        addPalmTree(g, 0.85, 0.36, -0.72, 0.92, 0.16)
        addPalmTree(g, -0.92, 0.36, 0.45, 0.84, 0.15)
      } else if (i === 2) {
        // Arena Argumentasi (kiri): Deretan Rumah Gadang / Tongkonan beratap tanduk & pepohonan kelapa
        addRumahGadang(g, -0.25, 0.38, -0.22, 0.45)
        addRumahGadang(g, 0.48, 0.36, 0.35, 0.35)
        addPalmTree(g, -0.78, 0.38, 0.42, 0.96, 0.18)
        addPalmTree(g, 0.12, 0.38, -0.85, 0.88, 0.14)
        addPalmTree(g, 0.82, 0.36, -0.48, 0.85, 0.16)
      } else {
        // Puncak Literasi (kiri atas): Kompleks Candi Borobudur & Prambanan megah di atas bukit batu berundak
        addBorobudurTemple(g, -0.18, 0.44, -0.15, 1.15, 0.35)
        addJogloHouse(g, 0.62, 0.38, 0.22, -0.4, 0xb85028)
        addCandiBentar(g, 0.22, 0.36, 0.92, 0.78, 0.2)
        addPalmTree(g, -0.95, 0.36, 0.45, 0.85, 0.15)
        addPalmTree(g, 0.98, 0.36, -0.35, 0.82, 0.16)
      }

      g.userData = { i, ph: r(0, 6) }
      S.add(g)
      groups.push(g)

      // Label pulau bernuansa papan ukir kayu jati & emas songket sesuai ilustrasi
      const el = document.createElement('button')
      el.className = 'lab nq-wood-plaque'
      el.innerHTML = `${ok ? '' : '🔒 '}${it.n}<small>${it.lv}${ok ? '' : ' · ' + it.need + ' XP'}</small>`
      el.onclick = () => onPick(i)
      labBox.appendChild(el)
      labs.push(el)
    })

    // Pulau-pulau kecil pendukung, perahu cadik Nusantara, & kapal pinisi
    const bobs: { o: THREE.Object3D; ph: number; y0: number }[] = []
    const birds: { g: THREE.Group; ang: number; r: number; h: number; sp: number; w1: THREE.Mesh; w2: THREE.Mesh }[] = []
    const boats: { g: THREE.Group; ang: number; r: number; sp: number }[] = []
    const orn = seeded(999), rr = (a: number, b: number) => a + orn() * (b - a)

    const islet = (x: number, z: number, kind: number, sc: number) => {
      const g = new THREE.Group()
      g.position.set(x, rr(-0.14, 0.06), z)
      g.scale.setScalar(sc)
      const sand = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.18, 0.24, 14), std(0xf1d99a, 0.88, 0.02, sandTex))
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.98, 0.28, 14), std(0x5da449, 0.8, 0.02, grassTex))
      top.position.y = 0.16
      const rk = new THREE.Mesh(new THREE.ConeGeometry(0.92, 1.2, 10), std(0x636e72, 0.92, 0.04))
      rk.rotation.x = Math.PI
      rk.position.y = -0.68
      g.add(sand, top, rk)
      if (kind === 0) {
        // Pulau depan dengan balai/joglo & pohon kelapa (persis kiri bawah di gambar referensi)
        addJogloHouse(g, 0.06, 0.28, 0.04, 0.35, 0xb85028)
        addPalmTree(g, -0.45, 0.28, -0.25, 0.85, 0.18)
      } else if (kind === 1) {
        // Gugusan candi kecil di tengah danau (persis kiri tengah di gambar referensi)
        addBorobudurTemple(g, 0, 0.28, 0, 0.75, 0.2)
        addPalmTree(g, -0.58, 0.28, 0.22, 0.78, 0.16)
      } else if (kind === 2) {
        addPalmTree(g, -0.15, 0.28, -0.1, 0.88, 0.18)
        addPalmTree(g, 0.25, 0.28, 0.18, 0.74, 0.15)
      } else {
        ;[
          [-0.22, 0.28, 0.3],
          [0.24, 0.24, 0.22],
        ].forEach(([px, py, s]) => {
          const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), std(0x888279, 0.9, 0.05))
          m.position.set(px, py, 0.08)
          g.add(m)
        })
      }
      S.add(g)
      bobs.push({ o: g, ph: rr(0, 6), y0: g.position.y })
    }

    // Posisi pulau-pulau kecil sesuai komposisi visual ilustrasi
    ;([
      [-3.8, 13.5, 0, 1.28],  // Pulau kecil depan kiri dengan saung & pohon kelapa
      [-6.8, -5.2, 1, 1.32],  // Gugusan candi di tengah danau sebelah kiri Pandu
      [7.8, 7.6, 2, 1.15],
      [7.6, -7.4, 2, 1.18],
    ] as const).forEach(([x, z, kind, sc]) => islet(x, z, kind, sc))

    ;([
      [-17, 7],
      [-16, -8],
      [16, 8],
      [17, -7],
      [-6, -18],
      [7, -17],
      [-5, 17],
      [8, 16.5],
      [-22, 0],
      [22, 1],
      [0, -23],
      [1, 22],
    ] as const).forEach(([x, z], k) => islet(x, z, (k + 2) % 4, 0.9 + (k % 3) * 0.18))

    // Batu pijakan ukir berlumut menghubungkan pusat ke keempat pulau
    ;([
      [0, 1],
      [-1, 0],
      [0, -1],
      [1, 0],
    ] as const).forEach(([dx, dz]) => {
      for (let q = 0; q < 4; q++) {
        const d = 4.2 + q * 1.2
        const st = new THREE.Group()
        st.position.set(dx * d + dz * rr(-0.28, 0.28), -0.06, dz * d + dx * rr(-0.28, 0.28))
        const sc = 0.54 - q * 0.04
        st.add(new THREE.Mesh(new THREE.CylinderGeometry(sc, sc * 0.92, 0.22, 12), andesite))
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(sc * 0.84, sc * 0.88, 0.05, 12), std(0x639e4c, 0.82, 0.02))
        cap.position.y = 0.13
        st.add(cap)
        S.add(st)
        bobs.push({ o: st, ph: rr(0, 6), y0: -0.06 })
      }
    })

    // Perahu Cadik / Jukung Nusantara & Kapal Layar Pinisi (sesuai gambar referensi)
    const addNusantaraBoat = (isPinisi: boolean, sailColor: number) => {
      const boat = new THREE.Group()
      const hullLen = isPinisi ? 1.45 : 1.05
      const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.1, hullLen, 8), std(0x6b3818, 0.78, 0.06))
      hull.rotation.z = Math.PI / 2
      hull.scale.set(0.75, 1, isPinisi ? 1.45 : 1.1)
      boat.add(hull)

      if (!isPinisi) {
        // Cadik (outrigger) bambu di kiri-kanan jukung
        ;[-0.46, 0.46].forEach(cz => {
          const outrigger = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 6), std(0xc2934b, 0.75, 0.05))
          outrigger.rotation.z = Math.PI / 2
          outrigger.position.set(0, -0.03, cz)
          const boom = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.92), std(0x7c4d2b, 0.8, 0.04))
          boom.position.set(0, 0.05, 0)
          boat.add(outrigger, boom)
        })
      }

      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, isPinisi ? 1.2 : 0.95, 6), std(0x5c3419, 0.6, 0.2))
      mast.position.set(isPinisi ? -0.15 : 0, isPinisi ? 0.6 : 0.48, 0)
      const sail = new THREE.Mesh(
        new THREE.PlaneGeometry(isPinisi ? 0.62 : 0.56, isPinisi ? 0.82 : 0.68),
        new THREE.MeshStandardMaterial({ color: sailColor, roughness: 0.72, side: THREE.DoubleSide })
      )
      sail.position.set(isPinisi ? 0.12 : 0.15, isPinisi ? 0.65 : 0.54, 0)
      sail.rotation.y = 0.24
      boat.add(mast, sail)

      if (isPinisi) {
        const mast2 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.95, 6), std(0x5c3419, 0.6, 0.2))
        mast2.position.set(0.32, 0.48, 0)
        const sail2 = new THREE.Mesh(
          new THREE.PlaneGeometry(0.46, 0.62),
          new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72, side: THREE.DoubleSide })
        )
        sail2.position.set(0.5, 0.52, 0)
        sail2.rotation.y = 0.24
        boat.add(mast2, sail2)
      }
      return boat
    }

    if (!low) {
      const boatConfigs: [boolean, number, number, number, number][] = [
        [false, 0xf59e0b, 0.7, 6.2, 0.065],   // Jukung bercadik layar oranye-kuning di depan
        [false, 0xea580c, 2.3, 7.6, -0.055],  // Jukung bercadik layar merah-emas di kanan depan
        [true, 0xfffbeb, 3.8, 10.8, 0.045],   // Kapal Pinisi layar putih krem
        [true, 0xfef3c7, 5.4, 13.5, -0.04],   // Kapal Pinisi kedua di perairan luar
      ]
      boatConfigs.forEach(([isPinisi, col, ang, r, sp]) => {
        const b = addNusantaraBoat(isPinisi, col)
        S.add(b)
        boats.push({ g: b, ang, r, sp })
      })

      for (let k = 0; k < 6; k++) {
        const g = new THREE.Group()
        const wm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, side: THREE.DoubleSide })
        const w1 = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.16), wm)
        const w2 = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.16), wm)
        w1.position.x = -0.28
        w2.position.x = 0.28
        g.add(w1, w2)
        S.add(g)
        birds.push({ g, ang: rr(0, 6.28), r: rr(13, 19), h: rr(4.5, 8.5), sp: rr(0.12, 0.22) * (k % 2 ? 1 : -1), w1, w2 })
      }
    }

    // Pelataran Suci Candi Tengah dengan tangga batu berundak, Candi Bentar, Penjor Bali, Pelangi, dan Pandu
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.4, 0.48, 24), andesite)
    hub.position.y = -0.04
    hub.scale.set(1.42, 1, 1.42)
    hub.receiveShadow = !low
    S.add(hub)

    const hubInner = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.88, 0.16, 24), std(0xa39b8e, 0.84, 0.04, stoneTex))
    hubInner.position.y = 0.22
    hubInner.scale.set(1.38, 1, 1.38)
    hubInner.receiveShadow = !low
    S.add(hubInner)

    const hubRock = new THREE.Mesh(new THREE.ConeGeometry(1.85, 1.9, 16), andesiteDark)
    hubRock.rotation.x = Math.PI
    hubRock.position.y = -1.22
    hubRock.scale.set(1.42, 1, 1.42)
    S.add(hubRock)

    // Tangga batu candi di bagian depan pelataran tengah
    for (let st = 0; st < 4; st++) {
      const stair = new THREE.Mesh(new THREE.BoxGeometry(1.35 - st * 0.06, 0.12, 0.34), andesite)
      stair.position.set(0, -0.14 + st * 0.11, 2.65 - st * 0.26)
      stair.castShadow = !low
      stair.receiveShadow = !low
      S.add(stair)
    }

    const pivot = new THREE.Group()
    S.add(pivot)
    const rb = new THREE.Group()
    rb.position.set(0, 0.28, -1.55)
    rb.scale.setScalar(1.24)
    rb.userData = { rainbow: true }
    pivot.add(rb)

    const brickMat = std(0x9a4b2c, 0.88, 0.04, stoneTex)
    const trimStone = andesite
    const goldAccent = std(0xd97706, 0.42, 0.38)
    const bands: THREE.Mesh[] = []

    // Tembok batu bata kuno melengkung sebagai latar belakang pelataran Pandu
    const arcSegs = 9
    for (let s = 0; s < arcSegs; s++) {
      const frac = s / (arcSegs - 1)
      const ang = (frac - 0.5) * 1.48
      const radWall = 2.05
      const segGroup = new THREE.Group()
      segGroup.position.set(Math.sin(ang) * radWall, 0, Math.cos(ang) * radWall - radWall)
      segGroup.rotation.y = ang

      const isCenter = s === Math.floor(arcSegs / 2)
      const wallH = isCenter ? 1.55 : 1.02 - Math.abs(s - Math.floor(arcSegs / 2)) * 0.11

      // Badan tembok bata kuno
      const wallBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, wallH, 0.28), brickMat)
      wallBody.position.y = wallH / 2
      wallBody.castShadow = !low
      wallBody.receiveShadow = !low
      segGroup.add(wallBody)

      // Panel relief batu andesit di tengah tiap segmen tembok
      const relief = new THREE.Mesh(new THREE.BoxGeometry(0.36, wallH * 0.52, 0.31), trimStone)
      relief.position.y = wallH * 0.48
      segGroup.add(relief)

      // Mahkota / lis batu atas tembok
      const coping = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.36), trimStone)
      coping.position.y = wallH + 0.06
      coping.castShadow = !low
      segGroup.add(coping)

      // Pilar berundak di sela tembok
      if (s % 2 === 0 || isCenter) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.24, wallH + 0.28, 0.38), trimStone)
        pillar.position.set(0.28, (wallH + 0.28) / 2, 0.02)
        pillar.castShadow = !low
        const finial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 4), isCenter ? goldAccent : trimStone)
        finial.position.set(0.28, wallH + 0.4, 0.02)
        finial.rotation.y = Math.PI / 4
        segGroup.add(pillar, finial)
      }

      rb.add(segGroup)
      bands.push(wallBody)
    }

    // Sepasang Candi Bentar & Penjor Bali mengapit pelangi di pelataran tengah
    addCandiBentar(pivot, -1.35, 0.28, -0.55, 0.92, 0.22)
    addCandiBentar(pivot, 1.35, 0.28, -0.55, 0.92, -0.22)
    addPenjor(pivot, -2.55, 0.26, -1.35, -1)
    addPenjor(pivot, 2.55, 0.26, -1.35, 1)

    const N = 40, spPos = new Float32Array(N * 3), spVel = new Float32Array(N)
    const spGeo = new THREE.BufferGeometry()
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3))
    const spMat = new THREE.PointsMaterial({ size: 0.22, color: 0xffffff, transparent: true, opacity: 0 })
    const sparks = new THREE.Points(spGeo, spMat)
    sparks.frustumCulled = false
    rb.add(sparks)
    let rbT = -1
    const raka = makeRaka()
    raka.root.scale.setScalar(1)
    raka.baseY = 0.3
    raka.root.position.set(0, 0.3, 0.35)
    raka.root.traverse(obj => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = !low
        obj.receiveShadow = !low
      }
    })
    S.add(raka.root)
    const popRainbow = () => {
      rbT = 0
      raka.cheer()
      for (let k = 0; k < N; k++) {
        const a = Math.random() * Math.PI, rr = 1.3 + Math.random()
        spPos[k * 3] = Math.cos(a) * rr
        spPos[k * 3 + 1] = Math.sin(a) * rr
        spPos[k * 3 + 2] = 0
        spVel[k] = 0.5 + Math.random() * 1.2
      }
      cb.current.onRainbow()
    }

    let th = 0, thT = 0
    const size = () => {
      R.setSize(innerWidth, innerHeight, false)
      C.aspect = innerWidth / innerHeight
      C.updateProjectionMatrix()
    }
    size()
    addEventListener('resize', size)
    const rc = new THREE.Raycaster(), mv = new THREE.Vector2()
    const hit = (e: PointerEvent, extra: THREE.Object3D[]) => {
      mv.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1)
      rc.setFromCamera(mv, C)
      const h = rc.intersectObjects(extra, true)
      if (!h.length) return null
      let o: THREE.Object3D | null = h[0].object
      while (o && o.userData.i === undefined && !o.userData.rainbow && !o.userData.raka) o = o.parent
      return o
    }
    let down: { x: number; t: number } | null = null, drag = 0
    const pd = (e: PointerEvent) => {
      down = { x: e.clientX, t: thT }
      drag = 0
      cv.setPointerCapture(e.pointerId)
    }
    const pm = (e: PointerEvent) => {
      if (!down) {
        const o = hit(e, [...groups, rb, raka.root])
        cv.style.cursor = o ? 'pointer' : 'grab'
        return
      }
      const dx = e.clientX - down.x
      drag = Math.max(drag, Math.abs(dx))
      thT = down.t - dx * 0.005
    }
    const pu = (e: PointerEvent) => {
      if (down && drag < 6) {
        const o = hit(e, [...groups, rb, raka.root])
        if (o?.userData.raka) {
          raka.hop()
          cb.current.onMascot()
        } else if (o?.userData.rainbow) popRainbow()
        else if (o) onPick(o.userData.i)
      }
      down = null
    }
    cv.addEventListener('pointerdown', pd)
    cv.addEventListener('pointermove', pm)
    cv.addEventListener('pointerup', pu)
    const still = low || matchMedia('(prefers-reduced-motion:reduce)').matches
    const clock = new THREE.Clock(), v = new THREE.Vector3()
    let raf = 0, prev = 0, lastMsg = cb.current.msg
    const frame = () => {
      const t = clock.getElapsedTime(), dt = t - prev
      prev = t
      th += (thT - th) * 0.1
      const D = Math.min(34, Math.max(22, 11 / (0.466 * C.aspect)))
      C.position.set(Math.sin(th) * D * 0.93, D * 0.38, Math.cos(th) * D * 0.93)
      C.lookAt(0, 0.85, 0)
      bg.rotation.y = th
      pivot.rotation.y = th
      raka.root.rotation.y = th
      if (cb.current.msg !== lastMsg) {
        lastMsg = cb.current.msg
        raka.say(2.5)
      }
      raka.update(t)
      if (!still) {
        for (let i = 0; i < oceanPos.count; i++) {
          const ox = oceanPos.getX(i)
          const oz = oceanPos.getZ(i)
          const wave = Math.sin(ox * 0.22 + t * 1.35) * 0.065 + Math.cos(oz * 0.25 + t * 1.1) * 0.055
          oceanPos.setY(i, oceanBaseY[i] + wave)
        }
        oceanPos.needsUpdate = true
        oceanGeo.computeVertexNormals()

        foamRings.forEach((f, idx) => {
          const pulse = 1 + Math.sin(t * 1.8 + idx) * 0.045
          f.scale.set(pulse, pulse, 1)
          ;(f.material as THREE.MeshBasicMaterial).opacity = 0.32 + Math.sin(t * 1.8 + idx) * 0.12
        })

        groups.forEach(g => (g.position.y = Math.sin(t * 0.9 + g.userData.ph) * 0.09))
        bobs.forEach(b => (b.o.position.y = b.y0 + Math.sin(t * 0.8 + b.ph) * 0.08))
        boats.forEach(b => {
          b.ang += b.sp * dt
          b.g.position.set(Math.cos(b.ang) * b.r, -0.2 + Math.sin(t * 2.2 + b.ang * 4) * 0.03, Math.sin(b.ang) * b.r)
          b.g.rotation.y = -b.ang + (b.sp > 0 ? Math.PI / 2 : -Math.PI / 2)
          b.g.rotation.z = Math.sin(t * 2.5 + b.ang * 3) * 0.06
        })
        birds.forEach(b => {
          b.ang += b.sp * dt
          b.g.position.set(Math.cos(b.ang) * b.r, b.h + Math.sin(t + b.ang * 3) * 0.3, Math.sin(b.ang) * b.r)
          b.g.rotation.y = -b.ang + (b.sp > 0 ? 0 : Math.PI)
          const f = Math.sin(t * 9 + b.ang * 5) * 0.7
          b.w1.rotation.z = f
          b.w2.rotation.z = -f
        })
        clouds.forEach((c, i) => {
          c.position.x += 0.014 + i * 0.0025
          if (c.position.x > 88) c.position.x = -88
        })
      }
      if (rbT >= 0) {
        rbT += dt
        const k = Math.max(0, 1 - rbT / 1.6)
        rb.scale.setScalar(1.24 * (1 + 0.05 * Math.sin(rbT * 12) * k))
        bands.forEach((b, j) => {
          const mat = b.material as THREE.MeshStandardMaterial
          mat.emissive.setHex(0xd97706)
          mat.emissiveIntensity = Math.max(0, Math.sin(rbT * 8 - j * 0.5) * 0.28 * k)
        })
        for (let q = 0; q < N; q++) spPos[q * 3 + 1] += spVel[q] * dt
        spGeo.attributes.position.needsUpdate = true
        spMat.opacity = k
        if (rbT > 1.6) {
          rbT = -1
          rb.scale.setScalar(1.24)
          bands.forEach(b => {
            ;(b.material as THREE.MeshStandardMaterial).emissiveIntensity = 0
          })
          spMat.opacity = 0
        }
      }
      groups.forEach((g, i) => {
        v.set(g.position.x, g.position.y + 2.85, g.position.z).project(C)
        const L = labs[i]
        L.style.left = ((v.x + 1) / 2) * innerWidth + 'px'
        L.style.top = ((1 - v.y) / 2) * innerHeight + 'px'
        L.style.fontSize = Math.max(12, Math.min(22, 300 / C.position.distanceTo(g.position))) + 'px'
      })
      v.set(0, 3.45, 0.3).project(C)
      hint.style.left = ((v.x + 1) / 2) * innerWidth + 'px'
      hint.style.top = ((1 - v.y) / 2) * innerHeight + 'px'
      R.render(S, C)
      raf = requestAnimationFrame(frame)
    }
    frame()
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', size)
      cv.removeEventListener('pointerdown', pd)
      cv.removeEventListener('pointermove', pm)
      cv.removeEventListener('pointerup', pu)
      labBox.innerHTML = ''
      R.dispose()
    }
  }, [xp, onPick, low])

  return (
    <>
      <canvas ref={cvRef} className="scene" aria-label="Kepulauan Nusantara 3D dengan pelangi dan Pandu di tengah" />
      <div ref={labRef} className="labels" />
      <div ref={hintRef} className="hint">{msg}</div>
    </>
  )
}
