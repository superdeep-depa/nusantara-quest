import { useEffect, useState } from 'react'
import type { MisteriCase, NusantaraSceneId, SceneCharacter } from './misteriData'

type Props = {
  location: string
  region?: string
  sceneId: NusantaraSceneId
  characters: SceneCharacter[]
  onTalk?: (charName: string, dialogue: string) => void
}

type WalkerState = {
  id: string
  x: number
  y: number
  targetX: number
  targetY: number
  facing: 1 | -1
  stepPhase: number
}

type PaletteSpec = {
  skin: string
  skinShadow: string
  hair: string
  shirt: string
  shirtShade: string
  pants: string
  hairStyle: 'short' | 'bun' | 'cap' | 'hijab' | 'curly' | 'neat'
}

const PALETTES: Record<string, PaletteSpec> = {
  '#2563eb': { skin: '#c68b59', skinShadow: '#9e683c', hair: '#1e1b18', shirt: '#1d4ed8', shirtShade: '#1e3a8a', pants: '#1e293b', hairStyle: 'short' },
  '#059669': { skin: '#e8b892', skinShadow: '#c7926b', hair: '#3b281c', shirt: '#047857', shirtShade: '#064e3b', pants: '#334155', hairStyle: 'hijab' },
  '#d97706': { skin: '#f1c6a5', skinShadow: '#cfa07c', hair: '#271a12', shirt: '#f59e0b', shirtShade: '#b45309', pants: '#1e3a8a', hairStyle: 'bun' },
  '#0284c7': { skin: '#b97a4b', skinShadow: '#8f5830', hair: '#171717', shirt: '#0369a1', shirtShade: '#0c4a6e', pants: '#27272a', hairStyle: 'cap' },
  '#0f766e': { skin: '#b07246', skinShadow: '#85502b', hair: '#292524', shirt: '#f8fafc', shirtShade: '#cbd5e1', pants: '#0f172a', hairStyle: 'neat' },
  '#ea580c': { skin: '#9c6137', skinShadow: '#734423', hair: '#1c1917', shirt: '#c2410c', shirtShade: '#7c2d12', pants: '#1e293b', hairStyle: 'curly' },
  '#16a34a': { skin: '#d49a6a', skinShadow: '#ab7448', hair: '#18181b', shirt: '#22c55e', shirtShade: '#15803d', pants: '#0f172a', hairStyle: 'short' },
  '#7c3aed': { skin: '#ecc09c', skinShadow: '#c49470', hair: '#2a1810', shirt: '#6d28d9', shirtShade: '#4c1d95', pants: '#1e293b', hairStyle: 'hijab' },
  '#0d9488': { skin: '#c48658', skinShadow: '#99623a', hair: '#1f1916', shirt: '#f1f5f9', shirtShade: '#cbd5e1', pants: '#0f766e', hairStyle: 'hijab' },
  '#4f46e5': { skin: '#e6b894', skinShadow: '#bd8d68', hair: '#26211d', shirt: '#ffffff', shirtShade: '#cbd5e1', pants: '#1e293b', hairStyle: 'neat' },
  '#b45309': { skin: '#cf9365', skinShadow: '#a36b42', hair: '#292524', shirt: '#1e3a8a', shirtShade: '#172554', pants: '#0f172a', hairStyle: 'cap' },
  '#9333ea': { skin: '#edd0b6', skinShadow: '#c29f82', hair: '#3b2418', shirt: '#7e22ce', shirtShade: '#581c87', pants: '#1e293b', hairStyle: 'hijab' },
  '#15803d': { skin: '#d9a072', skinShadow: '#ad774c', hair: '#292018', shirt: '#166534', shirtShade: '#14532d', pants: '#3f2e21', hairStyle: 'bun' },
  '#db2777': { skin: '#ecc2a0', skinShadow: '#c29370', hair: '#24150e', shirt: '#be185d', shirtShade: '#831843', pants: '#1e293b', hairStyle: 'bun' },
  '#475569': { skin: '#9c6239', skinShadow: '#734424', hair: '#18181b', shirt: '#334155', shirtShade: '#1e293b', pants: '#0f172a', hairStyle: 'curly' },
  '#6366f1': { skin: '#e3b490', skinShadow: '#b88764', hair: '#1e1b18', shirt: '#312e81', shirtShade: '#1e1b4b', pants: '#0f172a', hairStyle: 'neat' },
  '#0891b2': { skin: '#c78a5b', skinShadow: '#9c653c', hair: '#3f3f46', shirt: '#0e7490', shirtShade: '#164e63', pants: '#1e293b', hairStyle: 'short' },
}

const DEFAULT_PALETTE: PaletteSpec = {
  skin: '#cf9467',
  skinShadow: '#a36c43',
  hair: '#1f1b18',
  shirt: '#1e40af',
  shirtShade: '#1e3a8a',
  pants: '#1e293b',
  hairStyle: 'short',
}

function WalkingFigure3D({
  accent,
  isSelected,
  isSpoken,
  facing,
  stepPhase,
}: {
  accent: string
  isSelected: boolean
  isSpoken: boolean
  facing: 1 | -1
  stepPhase: number
}) {
  const p = PALETTES[accent] || DEFAULT_PALETTE
  const swing = Math.sin(stepPhase) * 7.5
  const armSwing = -Math.sin(stepPhase) * 6.5
  const bob = Math.abs(Math.cos(stepPhase)) * -2.4
  const uid = accent.replace('#', '')

  return (
    <svg
      viewBox="0 0 84 114"
      className="mp-walk-svg"
      style={{ transform: `scaleX(${facing})` }}
      aria-hidden="true"
    >
      <defs>
          <filter id="charShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="2.2" floodColor="#0f172a" floodOpacity="0.34" /></filter>
        <radialGradient id={`shadow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(15,23,42,0.48)" />
          <stop offset="100%" stopColor="rgba(15,23,42,0)" />
        </radialGradient>
        <linearGradient id={`shirt3d-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={p.shirt} />
          <stop offset="100%" stopColor={p.shirtShade} />
        </linearGradient>
        <radialGradient id={`head3d-${uid}`} cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor={p.skin} />
          <stop offset="100%" stopColor={p.skinShadow} />
        </radialGradient>
      </defs>

      <ellipse cx="42" cy="106" rx="20" ry="5.5" fill={`url(#shadow-${uid})`} />

      <g transform={`translate(0, ${bob})`}>
        <line x1="38" y1="73" x2={38 + swing} y2="99" stroke={p.pants} strokeWidth="7.2" strokeLinecap="round" />
        <line x1="46" y1="73" x2={46 - swing} y2="99" stroke={p.pants} strokeWidth="7.2" strokeLinecap="round" />
        <ellipse cx={40 + swing} cy="101" rx="6" ry="2.8" fill="#0f172a" />
        <ellipse cx={48 - swing} cy="101" rx="6" ry="2.8" fill="#0f172a" />

        <line x1="29" y1="47" x2={25 - armSwing} y2="69" stroke={p.shirtShade} strokeWidth="6.5" strokeLinecap="round" />
        <circle cx={25 - armSwing} cy="71" r="3.6" fill={p.skinShadow} />

        <rect
          x="30"
          y="42"
          width="24"
          height="33"
          rx="8"
          fill={`url(#shirt3d-${uid})`}
          stroke="#0f172a"
          strokeWidth="1.4"
        />

        <line x1="54" y1="47" x2={58 + armSwing} y2="69" stroke={p.shirtShade} strokeWidth="6.5" strokeLinecap="round" />
        <circle cx={58 + armSwing} cy="71" r="3.6" fill={p.skin} />

        <ellipse cx="42" cy="24" rx="12.5" ry="14" fill={`url(#head3d-${uid})`} stroke="#0f172a" strokeWidth="1.4" />

        {p.hairStyle === 'hijab' && (
          <path
            d="M28 24 C27 10, 57 10, 56 24 C57 36, 53 46, 42 47 C31 46, 27 36, 28 24 Z"
            fill={`url(#shirt3d-${uid})`}
            stroke="#0f172a"
            strokeWidth="1.3"
          />
        )}
        {p.hairStyle === 'bun' && (
          <g>
            <circle cx="42" cy="9" r="5.5" fill={p.hair} />
            <path d="M29 22 C30 10, 54 10, 55 22 C50 16, 34 16, 29 22 Z" fill={p.hair} />
          </g>
        )}
        {p.hairStyle === 'cap' && (
          <g>
            <path d="M29 20 C31 10, 53 10, 55 20 Z" fill={accent} stroke="#0f172a" strokeWidth="1.2" />
            <rect x="29" y="18" width="32" height="3.5" rx="1.5" fill={accent} stroke="#0f172a" strokeWidth="1.2" />
          </g>
        )}
        {(p.hairStyle === 'short' || p.hairStyle === 'neat' || p.hairStyle === 'curly') && (
          <path d="M29.5 22 C30.5 10, 53.5 10, 54.5 22 C50 16, 34 16, 29.5 22 Z" fill={p.hair} />
        )}

        <circle cx="46.5" cy="24.5" r="2" fill="#0f172a" />
        <circle cx="47.1" cy="23.9" r="0.7" fill="#ffffff" />
        <path
          d={isSelected ? 'M43 31 Q46.5 33.5 50 31' : 'M43.5 30.5 Q46.5 32 49.5 30.5'}
          stroke="#7c2d12"
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
        />

        {isSpoken && (
          <g transform="translate(56, 4)">
            <circle cx="8" cy="8" r="8" fill="#16a34a" stroke="#ffffff" strokeWidth="1.8" />
            <path d="M4.5 8.5 L7 11 L11.5 6" stroke="#ffffff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </g>
    </svg>
  )
}

function Nusantara3DScene({ sceneId }: { sceneId: NusantaraSceneId }) {
  return (
    <svg viewBox="0 0 960 360" className="mp-iso-svg" preserveAspectRatio="none" aria-hidden="true">
      <defs>
          <filter id="charShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="2.2" floodColor="#0f172a" floodOpacity="0.34" /></filter>
        <linearGradient id="sky3d" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="65%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#fef9c3" />
        </linearGradient>
        <linearGradient id="nightSky3d" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#090d16" />
          <stop offset="60%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#312e81" />
        </linearGradient>
        <linearGradient id="sea3d" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="55%" stopColor="#0369a1" />
          <stop offset="100%" stopColor="#0c4a6e" />
        </linearGradient>
        <linearGradient id="land3d" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a3e635" />
          <stop offset="100%" stopColor="#4d7c0f" />
        </linearGradient>
        <linearGradient id="wood3d" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
      </defs>

      {/* Langit & horizon 3D */}
      <rect width="960" height="360" fill={sceneId === 'observatorium_bosscha_lembang' ? 'url(#nightSky3d)' : 'url(#sky3d)'} />

      {/* Pegunungan / laut 3D di latar belakang */}
      {sceneId === 'observatorium_bosscha_lembang' ? (
        <g>
          <circle cx="140" cy="54" r="3" fill="#f8fafc" />
          <circle cx="320" cy="38" r="2.5" fill="#fde047" />
          <circle cx="640" cy="48" r="3" fill="#f8fafc" />
          <circle cx="810" cy="40" r="2.5" fill="#bae6fd" />
          <path d="M0 175 Q240 115 480 165 T960 150 L960 360 L0 360 Z" fill="#1e293b" />
          {/* Kubah observatorium 3D */}
          <ellipse cx="480" cy="155" rx="86" ry="72" fill="#cbd5e1" stroke="#475569" strokeWidth="3" />
          <rect x="394" y="155" width="172" height="42" fill="#64748b" />
          <line x1="480" y1="83" x2="480" y2="155" stroke="#334155" strokeWidth="3" />
        </g>
      ) : (
        <g>
          {/* Gunung & perbukitan 3D berlapis */}
          <path d="M0 158 Q190 92 380 154 T760 132 T960 152 L960 360 L0 360 Z" fill="#65a30d" opacity="0.55" />
          {/* Perairan & garis pantai 3D */}
          <polygon points="0,210 340,210 520,360 0,360" fill="url(#sea3d)" />
          <polygon points="295,205 365,205 555,360 475,360" fill="#fde68a" opacity="0.88" />
          {/* Daratan utama 3D */}
          <polygon points="335,205 960,205 960,360 545,360" fill="url(#land3d)" />
        </g>
      )}

      {/* Arsitektur khas Nusantara 3D per lokasi */}
      {sceneId === 'pendopo_keraton_cirebon' && (
        <g>
          {/* Atap joglo/limasan 3D & tiang pendopo */}
          <polygon points="240,128 480,62 720,128 675,146 480,92 285,146" fill="#78350f" />
          <polygon points="285,146 480,92 675,146 675,235 285,235" fill="#fef3c7" opacity="0.92" />
          <rect x="305" y="138" width="14" height="98" fill="#451a03" />
          <rect x="473" y="96" width="16" height="140" fill="#451a03" />
          <rect x="641" y="138" width="14" height="98" fill="#451a03" />
          <rect x="210" y="232" width="540" height="128" fill="url(#wood3d)" />
        </g>
      )}

      {sceneId === 'pelabuhan_sundakelapa' && (
        <g>
          {/* Kapal pinisi & dermaga kayu 3D */}
          <path d="M120,235 L260,235 L236,262 L144,262 Z" fill="#dc2626" />
          <line x1="170" y1="235" x2="170" y2="145" stroke="#451a03" strokeWidth="4" />
          <line x1="212" y1="235" x2="212" y2="160" stroke="#451a03" strokeWidth="4" />
          <polygon points="170,152 225,185 170,218" fill="#f8fafc" opacity="0.92" />
          <polygon points="250,248 430,285 405,305 225,268" fill="#92400e" />
        </g>
      )}

      {sceneId === 'pasar_terapung_banjarmasin' && (
        <g>
          {/* Jukung-jukung berpayung & air sungai 3D */}
          <rect x="0" y="185" width="960" height="175" fill="url(#sea3d)" />
          <path d="M140,225 Q230,248 320,225 L295,248 L165,248 Z" fill="#d97706" />
          <path d="M560,220 Q660,245 760,220 L735,245 L585,245 Z" fill="#ea580c" />
          <ellipse cx="230" cy="212" rx="34" ry="12" fill="#facc15" />
          <ellipse cx="660" cy="208" rx="36" ry="12" fill="#38bdf8" />
        </g>
      )}

      {sceneId === 'kampung_tenun_songket_palembang' && (
        <g>
          {/* Rumah panggung & alat tenun 3D */}
          <polygon points="360,136 520,76 680,136" fill="#991b1b" />
          <rect x="382" y="136" width="276" height="92" fill="#fde68a" />
          <rect x="396" y="228" width="12" height="132" fill="#78350f" />
          <rect x="632" y="228" width="12" height="132" fill="#78350f" />
          <rect x="210" y="232" width="540" height="128" fill="url(#wood3d)" />
        </g>
      )}

      {sceneId === 'hutan_pinus_dieng_wonosobo' && (
        <g>
          {/* Deretan pohon pinus 3D berlapis */}
          {[90, 175, 265, 695, 785, 870].map((px, i) => (
            <g key={i} transform={`translate(${px}, ${175 + (i % 2) * 14})`}>
              <rect x="-5" y="10" width="10" height="36" fill="#451a03" />
              <polygon points="0,-52 -24,-10 24,-10" fill="#166534" />
              <polygon points="0,-32 -28,14 28,14" fill="#15803d" />
            </g>
          ))}
        </g>
      )}

      {sceneId === 'dermaga_phini_bulukumba' && (
        <g>
          <polygon points="270,245 480,295 455,318 245,268" fill="#78350f" />
          <path d="M135,215 L255,215 L235,238 L155,238 Z" fill="#f97316" />
        </g>
      )}

      {sceneId === 'balai_batik_lasem_rembang' && (
        <g>
          <rect x="260" y="102" width="440" height="128" rx="8" fill="#fff7ed" stroke="#9a3412" strokeWidth="4" />
          <polygon points="240,102 480,52 720,102" fill="#9a3412" />
          <rect x="210" y="232" width="540" height="128" fill="url(#wood3d)" />
        </g>
      )}

      {sceneId === 'sawah_terasering_ubud_gianyar' && (
        <g>
          {/* Terasering sawah 3D berundak */}
          <path d="M0,175 Q480,145 960,175 L960,215 Q480,185 0,215 Z" fill="#4ade80" />
          <path d="M0,215 Q480,185 960,215 L960,255 Q480,225 0,255 Z" fill="#22c55e" />
          <path d="M0,255 Q480,225 960,255 L960,360 L0,360 Z" fill="#16a34a" />
        </g>
      )}

      {sceneId === 'stasiun_lawang_sewu_semarang' && (
        <g>
          {/* Bangunan kolonial & peron 3D */}
          <rect x="250" y="95" width="460" height="135" fill="#fef2f2" stroke="#991b1b" strokeWidth="4" />
          <polygon points="480,42 525,95 435,95" fill="#991b1b" />
          <rect x="0" y="230" width="960" height="130" fill="#64748b" />
          <rect x="0" y="230" width="960" height="8" fill="#facc15" />
        </g>
      )}

      {sceneId === 'benteng_fort_rotterdam_makassar' && (
        <g>
          {/* Dinding & bastion benteng 3D */}
          <polygon points="220,122 310,96 310,225 220,235" fill="#e2e8f0" stroke="#475569" strokeWidth="3" />
          <polygon points="310,96 660,96 660,225 310,225" fill="#cbd5e1" stroke="#475569" strokeWidth="3" />
          <polygon points="660,96 750,122 750,235 660,225" fill="#94a3b8" stroke="#475569" strokeWidth="3" />
        </g>
      )}

      {sceneId === 'rumah_gadang_nagari_bukittinggi' && (
        <g>
          {/* Atap gonjong melengkung 3D */}
          <path d="M230,150 Q310,55 390,150 Q480,45 570,150 Q650,55 730,150 Z" fill="#7f1d1d" />
          <rect x="260" y="150" width="440" height="84" fill="#fef3c7" stroke="#78350f" strokeWidth="3" />
        </g>
      )}

      {sceneId === 'pantai_lampuuk_aceh_besar' && (
        <g>
          {/* Pohon cemara pesisir & laut 3D */}
          <rect x="0" y="195" width="960" height="165" fill="url(#sea3d)" />
          <path d="M0,255 Q480,225 960,265 L960,360 L0,360 Z" fill="#fde68a" />
          {[140, 220, 740, 820].map((cx, i) => (
            <g key={i} transform={`translate(${cx}, 215)`}>
              <rect x="-4" y="8" width="8" height="32" fill="#78350f" />
              <polygon points="0,-46 -18,-4 18,-4" fill="#15803d" />
              <polygon points="0,-24 -22,12 22,12" fill="#166534" />
            </g>
          ))}
        </g>
      )}

      {sceneId === 'taman_anggrek_purwodadi_pasuruan' && (
        <g>
          {/* Rumah naungan paranet & pot 3D */}
          <rect x="220" y="96" width="520" height="136" rx="10" fill="#dcfce7" fillOpacity="0.55" stroke="#15803d" strokeWidth="4" />
          <line x1="220" y1="140" x2="740" y2="140" stroke="#166534" strokeWidth="2" strokeDasharray="8 6" />
          <line x1="220" y1="184" x2="740" y2="184" stroke="#166534" strokeWidth="2" strokeDasharray="8 6" />
        </g>
      )}

      {sceneId === 'alun_alun_tugu_yogyakarta' && (
        <g>
          {/* Tugu & taman kota 3D */}
          <rect x="464" y="66" width="32" height="162" rx="6" fill="#f8fafc" stroke="#94a3b8" strokeWidth="3" />
          <circle cx="480" cy="56" r="14" fill="#f59e0b" />
          <circle cx="210" cy="195" r="34" fill="#15803d" />
          <circle cx="750" cy="195" r="34" fill="#15803d" />
        </g>
      )}

      {sceneId === 'pelabuhan_labuan_bajo_manggarai_barat' && (
        <g>
          {/* Perbukitan karang & teluk 3D */}
          <path d="M0,185 Q180,120 360,185 T720,175 L960,195 L960,360 L0,360 Z" fill="#0ea5e9" />
          <path d="M580,185 Q710,125 840,185 L960,185 L960,235 L580,235 Z" fill="#4d7c0f" />
        </g>
      )}

      {sceneId === 'kampung_adat_wae_rebo_ntt' && (
        <g>
          {/* Mbaru Niang kerucut beratap ijuk 3D */}
          <polygon points="340,225 480,58 620,225" fill="#451a03" />
          <polygon points="365,225 480,82 595,225" fill="#78350f" />
          <rect x="415" y="190" width="130" height="45" fill="#92400e" />
        </g>
      )}

      {sceneId === 'danau_sentarum_kapuas_hulu' && (
        <g>
          {/* Danau & hutan rawa 3D */}
          <rect x="0" y="185" width="960" height="175" fill="#0284c7" />
          <ellipse cx="480" cy="245" rx="340" ry="68" fill="#0ea5e9" opacity="0.65" />
          <circle cx="150" cy="185" r="42" fill="#15803d" />
          <circle cx="810" cy="185" r="42" fill="#15803d" />
        </g>
      )}

      {sceneId === 'kawasan_borobudur_magelang' && (
        <g>
          {/* Undakan stupa & perbukitan 3D */}
          <rect x="250" y="175" width="460" height="22" fill="#94a3b8" />
          <rect x="300" y="153" width="360" height="22" fill="#cbd5e1" />
          <rect x="350" y="131" width="260" height="22" fill="#e2e8f0" />
          <ellipse cx="480" cy="112" rx="26" ry="20" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
        </g>
      )}

      {sceneId === 'teluk_raja_ampat_papua_barat_daya' && (
        <g>
          {/* Gugusan pulau karst & laut biru toska 3D */}
          <rect x="0" y="178" width="960" height="182" fill="#0891b2" />
          <path d="M160,185 Q220,130 280,185 Z" fill="#166534" />
          <path d="M430,185 Q500,120 570,185 Z" fill="#15803d" />
          <path d="M710,185 Q775,135 840,185 Z" fill="#166534" />
        </g>
      )}

      {/* Jalur jalan setapak / dek bawah 3D */}
      <rect x="0" y="236" width="960" height="124" fill="rgba(15, 23, 42, 0.14)" />
    </svg>
  )
}

export default function LocationStage({ location, region, sceneId, characters, onTalk }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [spokenIds, setSpokenIds] = useState<string[]>([])
  const [walkers, setWalkers] = useState<WalkerState[]>(() =>
    characters.map((c, idx) => {
      const destX = Math.min(86, Math.max(14, c.xPercent + (idx % 2 === 0 ? 12 : -12)))
      const destY = Math.min(86, Math.max(64, c.yPercent + (idx === 1 ? -4 : 5)))
      return {
        id: c.id,
        x: c.xPercent,
        y: c.yPercent,
        targetX: destX,
        targetY: destY,
        facing: destX >= c.xPercent ? 1 : -1,
        stepPhase: idx * 1.4,
      }
    })
  )

  useEffect(() => {
    const interval = setInterval(() => {
      setWalkers(prev =>
        prev.map((w, idx) => {
          if (w.id === selectedId) {
            return { ...w, stepPhase: w.stepPhase + 0.03 }
          }
          const dx = w.targetX - w.x
          const dy = w.targetY - w.y
          const dist = Math.hypot(dx, dy)
          if (dist < 1.2) {
            const baseChar = characters[idx]
            const goBack = Math.abs(w.x - (baseChar?.xPercent ?? w.x)) > 6
            const nextX = goBack
              ? (baseChar?.xPercent ?? 45)
              : Math.min(86, Math.max(14, (baseChar?.xPercent ?? 45) + ((idx * 17) % 22) - 9))
            const nextY = goBack
              ? (baseChar?.yPercent ?? 73)
              : Math.min(86, Math.max(64, (baseChar?.yPercent ?? 73) + ((idx * 11) % 10) - 5))
            return {
              ...w,
              targetX: nextX,
              targetY: nextY,
              facing: nextX >= w.x ? 1 : -1,
            }
          }
          const speed = 0.4
          const nx = w.x + (dx / dist) * speed
          const ny = w.y + (dy / dist) * speed
          return {
            ...w,
            x: nx,
            y: ny,
            facing: dx >= 0 ? 1 : -1,
            stepPhase: w.stepPhase + 0.34,
          }
        })
      )
    }, 35)
    return () => clearInterval(interval)
  }, [characters, selectedId])

  const activeChar = characters.find(c => c.id === selectedId) || null

  const handleCharClick = (char: SceneCharacter) => {
    const isSame = selectedId === char.id
    const nextId = isSame ? null : char.id
    setSelectedId(nextId)
    if (nextId && !spokenIds.includes(char.id)) {
      setSpokenIds(prev => [...prev, char.id])
    }
    if (nextId) {
      onTalk?.(char.name, char.dialogue)
    }
  }

  const handleStageFieldClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedId) return
    const rect = e.currentTarget.getBoundingClientRect()
    const clickX = Math.min(88, Math.max(12, ((e.clientX - rect.left) / rect.width) * 100))
    const clickY = Math.min(86, Math.max(62, ((e.clientY - rect.top) / rect.height) * 100))
    setWalkers(prev =>
      prev.map(w =>
        w.id === selectedId
          ? { ...w, targetX: clickX, targetY: clickY, facing: clickX >= w.x ? 1 : -1 }
          : w
      )
    )
  }

  return (
    <div className="mp-stage">
      <Nusantara3DScene sceneId={sceneId} />

      <div className="mp-stage-header">
        <span className="mp-stage-place">
          <b>{location}</b>
          {region ? ` · ${region}` : ''}
        </span>
        <span className="mp-stage-hint">
          {selectedId
            ? 'Klik area bawah untuk mengarahkan tokoh berjalan · Klik tokoh untuk tutup dialog'
            : `Klik tokoh berjalan (${spokenIds.length}/${characters.length} diajak bicara)`}
        </span>
      </div>

      <div className="mp-stage-field" onClick={handleStageFieldClick}>
        {characters.map(char => {
          const w = walkers.find(item => item.id === char.id) || {
            id: char.id,
            x: char.xPercent,
            y: char.yPercent,
            targetX: char.xPercent,
            targetY: char.yPercent,
            facing: 1 as const,
            stepPhase: 0,
          }
          const isSelected = selectedId === char.id
          const hasTalked = spokenIds.includes(char.id)

          return (
            <button
              key={char.id}
              type="button"
              onClick={e => {
                e.stopPropagation()
                handleCharClick(char)
              }}
              style={{
                left: `${w.x}%`,
                top: `${w.y}%`,
                zIndex: isSelected ? 12 : Math.round(w.y),
              }}
              className={`mp-walker-btn ${isSelected ? 'selected' : ''} ${hasTalked ? 'talked' : ''}`}
              aria-label={`Ajak bicara ${char.name}, ${char.role}`}
            >
              <WalkingFigure3D
                accent={char.accent}
                isSelected={isSelected}
                isSpoken={hasTalked}
                facing={w.facing}
                stepPhase={w.stepPhase}
              />
              <span className="mp-char-tag" style={{ background: char.accent }}>
                {char.name}
              </span>
            </button>
          )
        })}
      </div>

      {activeChar && (
        <div className="mp-char-bubble mp-pop-in" style={{ borderLeftColor: activeChar.accent }}>
          <div className="mp-char-bubble-head">
            <b>{activeChar.name}</b>
            <span>{activeChar.role}</span>
            <button
              type="button"
              className="mp-char-close"
              onClick={() => setSelectedId(null)}
              aria-label="Tutup dialog karakter"
            >
              ✕
            </button>
          </div>
          <p>“{activeChar.dialogue}”</p>
        </div>
      )}
    </div>
  )
}
