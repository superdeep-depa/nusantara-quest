import type { ComponentType } from 'react'
import type { GameProps } from './types'
import BubblePop from './Game'
import WordChef from './WordChef'
import QuizRunner from './QuizRunner'
import HoaxHunter from './HoaxHunter'
import SandiNusantara from './SandiNusantara'
import MisteriPesan from './MisteriPesan'
import SidangParlemen from './SidangParlemen'
import PemburuSesatPikir from './PemburuSesatPikir'
import AuditorData from './AuditorData'
import BedahMetodologi from './BedahMetodologi'
import SintesisSumber from './SintesisSumber'
import DetektifBiasAkademik from './DetektifBiasAkademik'

export const GAMES: Record<string, { title: string; Component: ComponentType<GameProps> }> = {
  bubble: { title: 'Alphabet Bubble Pop', Component: BubblePop },
  chef: { title: 'Little Word Chef', Component: WordChef },
  runner: { title: 'Lari Kuis', Component: QuizRunner },
  hoax: { title: 'Pemburu Hoaks', Component: HoaxHunter },
  sandi: { title: 'Sandi Nusantara', Component: SandiNusantara },
  misteri: { title: 'Misteri Pesan Tersirat', Component: MisteriPesan },
  parlemen: { title: 'Sidang Parlemen Nusantara', Component: SidangParlemen },
  sesatpikir: { title: 'Pemburu Sesat Pikir', Component: PemburuSesatPikir },
  auditdata: { title: 'Auditor Data & Infografis', Component: AuditorData },
  metodologi: { title: 'Bedah Metodologi Riset', Component: BedahMetodologi },
  sintesis: { title: 'Sintesis Dua Sumber', Component: SintesisSumber },
  biasakademik: { title: 'Bias & Sitasi Akademik', Component: DetektifBiasAkademik },
}
