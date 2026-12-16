export const MAX_PER_TEAM = 5
export const MAX_TOTAL = MAX_PER_TEAM * 2
export const LS_PLAYERS = 'team-players-v2'
export const LS_ACTIVE = 'team-active-v2'
export const LS_ADMIN = 'm3-admin-v1'
export const LS_HISTORY = 'team-winhistory-v1'

export const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'equipo123'

export const uid = () => Math.random().toString(36).slice(2, 10)

export const shuffle = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// LP por racha (estilo LoL simplificado):
// base: gana +30 / pierde −15. Racha de 3+ victorias seguidas: gana +35.
// Perder con racha de victorias activa (rompe la racha): solo −12.
// Racha de 5+ derrotas seguidas: −20 (castigo). Tras romper racha vuelve el base.
export const LP_WIN = 30
export const LP_WIN_HOT = 35
export const LP_LOSS = 15
export const LP_LOSS_MERCY = 12
export const LP_LOSS_COLD = 20
export const HOT_STREAK = 3
export const COLD_STREAK = 5

export const nextStreakOnWin = (s) => (s > 0 ? s + 1 : 1)
export const nextStreakOnLoss = (s) => (s < 0 ? s - 1 : -1)
export const lpForWin = (streakBefore) => (nextStreakOnWin(streakBefore) >= HOT_STREAK ? LP_WIN_HOT : LP_WIN)
export const lpForLoss = (streakBefore) =>
  streakBefore > 0
    ? LP_LOSS_MERCY
    : Math.abs(nextStreakOnLoss(streakBefore)) >= COLD_STREAK
      ? LP_LOSS_COLD
      : LP_LOSS

export const MIN_GAMES = 5
export const WIN_PTS = 30
export const LOSS_PTS = 15
export const ELO_BASE = 1000

export const getMmr = (p) => p.mmr ?? (p.points != null ? p.points + 600 : ELO_BASE)
export const getPuntos = (p) => getMmr(p) - 600

export const ELO_TIERS = ['Hierro', 'Bronce', 'Plata', 'Oro', 'Platino', 'Esmeralda', 'Diamante']

export const getRank = (puntos) => {
  if (puntos >= 2800) return { name: 'Maestro', div: null, lp: null }
  return {
    name: ELO_TIERS[Math.floor(puntos / 400)],
    div: ['IV', 'III', 'II', 'I'][Math.floor((puntos % 400) / 100)],
    lp: puntos % 100,
  }
}

export const rankLabel = (r) => (r.lp === null || r.lp === undefined ? r.name : `${r.name} ${r.div} - ${r.lp} LP`)
export const rankShort = (r) => (r.div ? `${r.name} ${r.div}` : r.name)
export const getGames = (p) => (p.wins ?? 0) + (p.losses ?? 0)
export const getLosses = (p) => p.losses ?? 0
export const getStreak = (p) => p.streak ?? 0
export const getPentas = (p) => p.pentakills ?? 0
export const isPlaced = (p) => getGames(p) >= MIN_GAMES

export const getWrOrNeg = (p) => {
  const t = getGames(p)
  return t ? (p.wins ?? 0) / t : -1
}

export const SQL_PLAYERS = `create table if not exists players (
  id bigint generated always as identity primary key,
  name text not null,
  wins int default 0,
  losses int default 0,
  points int default 0,
  streak int default 0,
  pentakills int default 0,
  mmr int default 1000,
  avatar text,
  created_at timestamptz default now()
);
alter table players enable row level security;
drop policy if exists "demo" on players;
create policy "demo" on players for all using (true) with check (true);`

export const compressAvatar = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const S = 512
      const canvas = document.createElement('canvas')
      canvas.width = S
      canvas.height = S
      const ctx = canvas.getContext('2d')
      const side = Math.min(img.width, img.height)
      ctx.drawImage(
        img,
        (img.width - side) / 2, (img.height - side) / 2, side, side,
        0, 0, S, S
      )
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = reject
    img.src = url
  })
