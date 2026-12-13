import * as THREE from 'three'

function batik() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const x = c.getContext('2d')!
  x.fillStyle = '#e6c797'
  x.fillRect(0, 0, 128, 128)
  x.strokeStyle = '#4a2c18'
  x.lineWidth = 9
  for (let k = -128; k < 256; k += 32) {
    x.beginPath()
    x.moveTo(k, 0)
    x.lineTo(k + 128, 128)
    x.stroke()
  }
  x.strokeStyle = '#a8743d'
  x.lineWidth = 3
  for (let k = -112; k < 256; k += 32) {
    x.beginPath()
    x.moveTo(k, 0)
    x.lineTo(k + 128, 128)
    x.stroke()
  }
  x.fillStyle = '#4a2c18'
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      x.beginPath()
      x.arc(16 + i * 32, 16 + j * 32 + (i % 2) * 8, 3, 0, 6.3)
      x.fill()
    }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(3, 2)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// Pandu: karakter 3D realistis bergaya animasi Nusantara (kain batik, beskap beludru, blangkon, tas kulit).
export function makeRaka() {
  const root = new THREE.Group()
  const mat = (c: number, roughness = 0.72, metalness = 0.04) =>
    new THREE.MeshStandardMaterial({ color: c, roughness, metalness })
  const skin = 0xd69d6c, brown = 0x472918, gold = 0xdca944
  const add = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, p: THREE.Object3D = root) => {
    const o = new THREE.Mesh(g, m)
    o.position.set(x, y, z)
    p.add(o)
    return o
  }
  const blob = add(
    new THREE.CircleGeometry(0.58, 24),
    new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.22 }),
    0,
    0.01,
    0
  )
  blob.rotation.x = -Math.PI / 2

  // Sarung batik, selop kulit, beskap beludru & kancing emas
  add(new THREE.CylinderGeometry(0.36, 0.46, 1, 24), new THREE.MeshStandardMaterial({ map: batik(), roughness: 0.85, metalness: 0.02 }), 0, 0.56, 0)
  ;[-0.17, 0.17].forEach(x => {
    const s = add(new THREE.SphereGeometry(0.14, 12, 10), mat(0x9a6434, 0.52, 0.12), x, 0.05, 0.12)
    s.scale.set(1, 0.35, 1.5)
  })
  const jacket = add(new THREE.CylinderGeometry(0.32, 0.4, 0.8, 22), mat(brown, 0.82, 0.03), 0, 1.4, 0)
  jacket.scale.z = 0.85
  add(new THREE.BoxGeometry(0.09, 0.78, 0.02), mat(gold, 0.35, 0.55), 0, 1.4, 0.335)
  ;[1.15, 1.4, 1.65].forEach(y => add(new THREE.SphereGeometry(0.035, 10, 8), mat(0xfde68a, 0.25, 0.75), 0.09, y, 0.34))
  const collar = add(new THREE.TorusGeometry(0.2, 0.045, 10, 24), mat(gold, 0.35, 0.55), 0, 1.82, 0)
  collar.rotation.x = Math.PI / 2
  add(new THREE.CylinderGeometry(0.09, 0.1, 0.18, 12), mat(skin, 0.65, 0.02), 0, 1.92, 0)

  // Kepala & ekspresi wajah
  const head = new THREE.Group()
  head.position.y = 2.0
  root.add(head)
  const hd = add(new THREE.SphereGeometry(0.34, 24, 18), mat(skin, 0.62, 0.02), 0, 0.18, 0, head)
  hd.scale.y = 1.08
  const eyes = new THREE.Group()
  head.add(eyes)
  ;[-0.12, 0.12].forEach(x => {
    const w = add(new THREE.SphereGeometry(0.075, 12, 10), mat(0xffffff, 0.2, 0.05), x, 0.2, 0.28, eyes)
    w.scale.z = 0.5
    add(new THREE.SphereGeometry(0.042, 10, 8), mat(0x1c120a, 0.15, 0.1), x, 0.2, 0.32, eyes)
    const b = add(new THREE.BoxGeometry(0.11, 0.022, 0.02), mat(0x2a160a, 0.8, 0.02), x, 0.3, 0.31, head)
    b.rotation.z = x < 0 ? 0.12 : -0.12
    const ch = add(
      new THREE.SphereGeometry(0.06, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xe58a7a, roughness: 0.75, transparent: true, opacity: 0.45 }),
      x * 1.7,
      0.09,
      0.26,
      head
    )
    ch.scale.z = 0.3
    const ear = add(new THREE.SphereGeometry(0.07, 10, 8), mat(skin, 0.65, 0.02), x * 2.8, 0.18, 0, head)
    ear.scale.x = 0.6
  })
  add(new THREE.SphereGeometry(0.05, 10, 8), mat(0xc28355, 0.65, 0.02), 0, 0.14, 0.34, head)
  const mouth = add(new THREE.SphereGeometry(0.08, 12, 10), mat(0x8a2f2f, 0.5, 0.05), 0, 0.03, 0.31, head)
  mouth.scale.set(1.3, 0.3, 0.5)
  add(new THREE.SphereGeometry(0.36, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x3b2314, 0.82, 0.03), 0, 0.38, 0, head).scale.y = 0.75
  add(new THREE.CylinderGeometry(0.355, 0.355, 0.07, 22), mat(0x6b4426, 0.78, 0.04), 0, 0.4, 0, head)
  add(new THREE.SphereGeometry(0.15, 12, 10), mat(0x3b2314, 0.82, 0.03), 0, 0.42, -0.3, head)

  // Lengan & tas kulit literasi
  const arm = (side: number) => {
    const g = new THREE.Group()
    g.position.set(side * 0.36, 1.72, 0)
    root.add(g)
    add(new THREE.CylinderGeometry(0.085, 0.075, 0.6, 12), mat(brown, 0.82, 0.03), 0, -0.3, 0, g)
    add(new THREE.TorusGeometry(0.08, 0.022, 10, 16), mat(gold, 0.35, 0.55), 0, -0.58, 0, g).rotation.x = Math.PI / 2
    add(new THREE.SphereGeometry(0.085, 12, 10), mat(skin, 0.65, 0.02), 0, -0.68, 0, g)
    return g
  }
  const wave = arm(-1), bagArm = arm(1)
  add(new THREE.BoxGeometry(0.42, 0.32, 0.16), mat(0x8f4c22, 0.48, 0.12), 0, -0.92, 0, bagArm)
  add(new THREE.BoxGeometry(0.43, 0.12, 0.17), mat(0x6e3615, 0.45, 0.15), 0, -0.82, 0, bagArm)
  add(new THREE.SphereGeometry(0.03, 8, 8), mat(gold, 0.25, 0.75), 0, -0.88, 0.09, bagArm)

  let last = 0, talkUntil = 0, cheerUntil = 0, hopUntil = 0
  const api = {
    root,
    baseY: 0,
    say(d = 2.2) { talkUntil = last + d },
    cheer(d = 1.6) { cheerUntil = last + d },
    hop() { hopUntil = last + 0.55 },
    update(t: number) {
      last = t
      let y = Math.sin(t * 2.2) * 0.02
      const cheering = t < cheerUntil, talking = t < talkUntil
      if (cheering) y += Math.abs(Math.sin((cheerUntil - t) * 7)) * 0.3
      if (t < hopUntil) y += Math.sin(((hopUntil - t) / 0.55) * Math.PI) * 0.35
      root.position.y = api.baseY + y
      jacket.scale.y = 1 + Math.sin(t * 2.2) * 0.015
      const blink = t % 3.4 < 0.12
      eyes.scale.y = blink ? 0.1 : 1
      const waving = t % 7 < 1.8
      if (cheering) {
        wave.rotation.z = -(2.7 + Math.sin(t * 14) * 0.2)
        bagArm.rotation.z = 2.5 + Math.sin(t * 14) * 0.2
      } else {
        wave.rotation.z = waving ? -(2.5 + Math.sin(t * 12) * 0.25) : -0.12 - Math.sin(t * 1.5) * 0.03
        bagArm.rotation.z = 0.12 + Math.sin(t * 1.5 + 1) * 0.03
      }
      mouth.scale.y = talking ? 0.4 + Math.abs(Math.sin(t * 14)) * 0.9 : 0.3
      head.rotation.x = talking ? Math.sin(t * 7) * 0.06 : 0
      head.rotation.z = Math.sin(t * 0.8) * 0.03
    },
  }
  root.userData = { raka: true }
  return api
}
export type Pandu = ReturnType<typeof makeRaka>
