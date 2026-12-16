const CDRAGON_BASE = 'https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global'
const CHAMPIONS_URL = `${CDRAGON_BASE}/es_mx/v1/champion-summary.json`

export const ROLE_OPTIONS = [
  { id: 'all', label: 'Todos' },
  { id: 'fighter', label: 'Luchador' },
  { id: 'tank', label: 'Tanque' },
  { id: 'mage', label: 'Mago' },
  { id: 'assassin', label: 'Asesino' },
  { id: 'marksman', label: 'Tirador' },
  { id: 'support', label: 'Soporte' },
]

let cachedChampions = null

export const toPortraitUrl = (squarePortraitPath, id) => {
  if (typeof squarePortraitPath === 'string' && squarePortraitPath.startsWith('/lol-game-data/assets/')) {
    const rel = squarePortraitPath.slice('/lol-game-data/assets/'.length).toLowerCase()
    return `${CDRAGON_BASE}/default/${rel}`
  }
  return `${CDRAGON_BASE}/default/v1/champion-icons/${id}.png`
}

export async function fetchChampions() {
  if (cachedChampions) return cachedChampions

  const res = await fetch(CHAMPIONS_URL)
  if (!res.ok) {
    throw new Error(`Error al cargar campeones (${res.status})`)
  }
  const raw = await res.json()
  const list = (Array.isArray(raw) ? raw : [])
    .filter((c) => {
      const id = Number(c.id)
      const alias = c.alias ?? ''
      return id > 0 && id < 1000 && !alias.includes('_') && Boolean(c.name)
    })
    .map((c) => ({
      id: Number(c.id),
      name: c.name,
      alias: c.alias ?? '',
      roles: Array.isArray(c.roles) ? c.roles : [],
      iconUrl: toPortraitUrl(c.squarePortraitPath, c.id),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'))

  cachedChampions = list
  return list
}
