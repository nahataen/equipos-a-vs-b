import { useId } from 'react'

const TIER_PALETTES = {
  hierro: { rim: '#6b7280', body: '#272b33', hi: '#9ca3af', gem: '#64748b', wing: '#4b5563' },
  bronce: { rim: '#d97706', body: '#451a03', hi: '#fbbf24', gem: '#b45309', wing: '#92400e' },
  plata: { rim: '#cbd5e1', body: '#1e293b', hi: '#f8fafc', gem: '#94a3b8', wing: '#64748b' },
  oro: { rim: '#facc15', body: '#422006', hi: '#fef08a', gem: '#f59e0b', wing: '#ca8a04' },
  platino: { rim: '#2dd4bf', body: '#042f2e', hi: '#99f6e4', gem: '#14b8a6', wing: '#0f766e' },
  esmeralda: { rim: '#34d399', body: '#022c22', hi: '#a7f3d0', gem: '#10b981', wing: '#047857' },
  diamante: { rim: '#38bdf8', body: '#082f49', hi: '#bae6fd', gem: '#0ea5e9', wing: '#0369a1' },
  maestro: { rim: '#c084fc', body: '#2e1065', hi: '#f5d0fe', gem: '#a855f7', wing: '#eab308' },
  unplaced: { rim: '#475569', body: '#0f172a', hi: '#94a3b8', gem: '#334155', wing: '#334155' },
}

export function RankEmblem({ tier = 'unplaced', size = 30, title }) {
  const uid = useId()
  const key = tier.toLowerCase()
  const p = TIER_PALETTES[key] ?? TIER_PALETTES.unplaced
  const gradId = `crest-${key}-${uid}`
  const isHighTier = ['oro', 'platino', 'esmeralda', 'diamante', 'maestro'].includes(key)
  const isApex = key === 'diamante' || key === 'maestro'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className="lg-rank-emblem"
      role="img"
      aria-label={title ?? `Escudo ${tier}`}
    >
      <defs>
        <linearGradient id={gradId} x1="6" y1="4" x2="34" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={p.hi} />
          <stop offset="50%" stopColor={p.rim} />
          <stop offset="100%" stopColor={p.wing} />
        </linearGradient>
      </defs>

      {/* Side wing blades (wider & sharper for higher divisions) */}
      <path
        d={
          isApex
            ? 'M4 11L12 14L10 24L5 20L4 11ZM36 11L28 14L30 24L35 20L36 11Z'
            : 'M6 13L12 15L11 23L7 20L6 13ZM34 13L28 15L29 23L33 20L34 13Z'
        }
        fill={p.wing}
        stroke={`url(#${gradId})`}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Top crown / horns for Gold+ & Master */}
      {isHighTier && (
        <path
          d={key === 'maestro' ? 'M12 10L15 3L20 7L25 3L28 10Z' : 'M14 10L20 4L26 10Z'}
          fill={`url(#${gradId})`}
        />
      )}

      {/* Main LoL-inspired shield body */}
      <path
        d="M11 10L20 7L29 10L28 24L20 35L12 24L11 10Z"
        fill={p.body}
        stroke={`url(#${gradId})`}
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Inner beveled chevron */}
      <path
        d="M14.5 13.5L20 11L25.5 13.5L24.5 22.5L20 29.5L15.5 22.5L14.5 13.5Z"
        fill={p.wing}
        fillOpacity="0.35"
        stroke={p.hi}
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />

      {/* Central faceted gem */}
      <path
        d="M20 14L24 19.5L20 25.5L16 19.5L20 14Z"
        fill={p.gem}
        stroke={p.hi}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />

      {/* Specular crystal facet */}
      <path d="M20 14L22.5 19.5L20 20.5L17.5 19.5L20 14Z" fill={p.hi} fillOpacity="0.6" />
    </svg>
  )
}
