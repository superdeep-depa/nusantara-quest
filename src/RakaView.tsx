import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { makeRaka, type Pandu } from './raka'

// Pandu kecil (3D hidup) untuk dock game dan jendela obrolan. Bicara setiap `msg` berubah.
export default function RakaView({ msg, w = 90, h = 125, bust = false }: { msg: string; w?: number; h?: number; bust?: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null), rk = useRef<Pandu | null>(null)
  useEffect(() => {
    const R = new THREE.WebGLRenderer({ canvas: cv.current!, alpha: true, antialias: true })
    R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false)
    const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(30, w / h, 0.1, 50)
    if (bust) { C.position.set(0, 2.25, 2.7); C.lookAt(0, 2.2, 0) } else { C.position.set(0, 1.4, 6.4); C.lookAt(0, 1.35, 0) }
    S.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 1)); const d = new THREE.DirectionalLight(0xffffff, 0.8); d.position.set(2, 4, 5); S.add(d)
    const r = makeRaka(); rk.current = r; S.add(r.root)
    const clock = new THREE.Clock(); let raf = 0
    const loop = () => { const t = clock.getElapsedTime(); r.update(t); r.root.rotation.y = Math.sin(t * 0.6) * 0.25; R.render(S, C); raf = requestAnimationFrame(loop) }
    loop()
    return () => { cancelAnimationFrame(raf); R.dispose(); rk.current = null }
  }, [w, h, bust])
  useEffect(() => { rk.current?.say(2.2) }, [msg])
  return <canvas ref={cv} style={{ width: w, height: h, flex: 'none' }} role="img" aria-label="Pandu" />
}
