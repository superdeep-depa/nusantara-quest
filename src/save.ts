import { useEffect, useRef, useState } from 'react'
import { getSession } from './auth'

export type Save = { xp: number; coins: number; best: number }
const LEGACY_KEY = 'nq-save'
const keyFor = (profileId?: string) => (profileId && profileId !== 'guest' ? `nq-save:${profileId}` : LEGACY_KEY)

export function loadSaveFor(profileId?: string): Save {
  const k = keyFor(profileId)
  try {
    const raw = localStorage.getItem(k)
    if (raw) return { xp: 0, coins: 0, best: 0, ...JSON.parse(raw) }
    if (k !== LEGACY_KEY) {
      const legacy = localStorage.getItem(LEGACY_KEY)
      if (legacy) return { xp: 0, coins: 0, best: 0, ...JSON.parse(legacy) }
    }
  } catch {
    /* abaikan */
  }
  return { xp: 0, coins: 0, best: 0 }
}

export function useSave() {
  const session = getSession()
  const profileId = session?.id
  const key = keyFor(profileId)
  const [s, setS] = useState<Save>(() => loadSaveFor(profileId))
  const hydrated = useRef(false)

  // Sinkronisasi awal dari server (/api/progress) jika backend aktif dan bukan tamu
  useEffect(() => {
    if (!profileId || profileId === 'guest') {
      hydrated.current = true
      return
    }
    let alive = true
    fetch('/api/progress', { credentials: 'same-origin' })
      .then(r => (r.ok ? r.json() : null))
      .then((res: { data?: { save?: Save } } | null) => {
        if (!alive) return
        const remote = res?.data?.save
        if (remote && typeof remote.xp === 'number') {
          setS(prev => ({
            xp: Math.max(prev.xp, remote.xp || 0),
            coins: Math.max(prev.coins, remote.coins || 0),
            best: Math.max(prev.best, remote.best || 0),
          }))
        }
      })
      .catch(() => { /* mode lokal offline */ })
      .finally(() => { hydrated.current = true })
    return () => { alive = false }
  }, [profileId])

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(s))
    } catch {
      /* abaikan */
    }
    if (!hydrated.current || !profileId || profileId === 'guest') return
    void fetch('/api/progress', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: { save: s } }),
    }).catch(() => { /* abaikan saat offline */ })
  }, [key, profileId, s])

  return [s, setS] as const
}
