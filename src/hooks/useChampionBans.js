import { useCallback, useEffect, useState } from 'react'
import { fetchChampions } from '../services/championsApi.js'

export const MAX_BANS_PER_TEAM = 5
const LS_BANS = 'equipos_ab_bans_v1'
const EMPTY_BANS = { A: [], B: [] }

const loadStoredBans = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(LS_BANS) ?? 'null')
    if (parsed && Array.isArray(parsed.A) && Array.isArray(parsed.B)) {
      const valid = (arr) => arr.filter((c) => Number(c?.id) > 0 && Number(c?.id) < 1000).slice(0, MAX_BANS_PER_TEAM)
      return {
        A: valid(parsed.A),
        B: valid(parsed.B),
      }
    }
  } catch {
    // Ignore malformed localStorage payload
  }
  return EMPTY_BANS
}

export function useChampionBans() {
  const [champions, setChampions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeSide, setActiveSide] = useState('A')
  const [bans, setBans] = useState(loadStoredBans)

  const reloadChampions = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const list = await fetchChampions()
      setChampions(list)
    } catch (err) {
      setError(err?.message || 'No se pudo cargar la lista de campeones')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchChampions()
      .then((list) => {
        if (!cancelled) {
          setChampions(list)
          setError('')
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err?.message || 'No se pudo cargar la lista de campeones')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(LS_BANS, JSON.stringify(bans))
  }, [bans])

  const toggleBan = useCallback(
    (champ) => {
      let nextSideAfter = null
      setBans((prev) => {
        if (prev.A.some((c) => c.id === champ.id)) {
          return { ...prev, A: prev.A.filter((c) => c.id !== champ.id) }
        }
        if (prev.B.some((c) => c.id === champ.id)) {
          return { ...prev, B: prev.B.filter((c) => c.id !== champ.id) }
        }

        const other = activeSide === 'A' ? 'B' : 'A'
        const target =
          prev[activeSide].length < MAX_BANS_PER_TEAM
            ? activeSide
            : prev[other].length < MAX_BANS_PER_TEAM
              ? other
              : null
        if (!target) return prev

        const compact = { id: champ.id, name: champ.name, iconUrl: champ.iconUrl }
        const updated = { ...prev, [target]: [...prev[target], compact] }
        if (updated[target].length >= MAX_BANS_PER_TEAM && updated[other].length < MAX_BANS_PER_TEAM) {
          nextSideAfter = other
        }
        return updated
      })
      if (nextSideAfter) setActiveSide(nextSideAfter)
    },
    [activeSide]
  )

  const removeBan = useCallback((side, champId) => {
    setBans((prev) => ({
      ...prev,
      [side]: prev[side].filter((c) => c.id !== champId),
    }))
    setActiveSide(side)
  }, [])

  const clearBans = useCallback(() => {
    setBans(EMPTY_BANS)
    setActiveSide('A')
    localStorage.removeItem(LS_BANS)
  }, [])

  return {
    champions,
    loading,
    error,
    reloadChampions,
    bans,
    activeSide,
    setActiveSide,
    toggleBan,
    removeBan,
    clearBans,
  }
}
