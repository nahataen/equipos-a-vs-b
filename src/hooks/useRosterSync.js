import { useCallback, useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured } from '../lib/supabase.js'
import {
  deletePlayerInDb,
  fetchPlayersOrdered,
  insertPlayerInDb,
  subscribeToPlayers,
  unsubscribeFromPlayers,
} from '../services/playersApi.js'
import { LS_ACTIVE, LS_PLAYERS, MAX_TOTAL, uid } from '../utils/ranking.js'

export function useRosterSync({ requireAdmin, setStatus, setTeamA, setTeamB }) {
  const [allPlayers, setAllPlayers] = useState([])
  const [activeIds, setActiveIds] = useState([])
  const [name, setName] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const activePlayers = useMemo(
    () => allPlayers.filter((p) => activeIds.includes(p.id)),
    [allPlayers, activeIds]
  )
  const inactivePlayers = useMemo(
    () => allPlayers.filter((p) => !activeIds.includes(p.id)),
    [allPlayers, activeIds]
  )

  const fetchFreshPlayers = useCallback(async () => {
    const fresh = await fetchPlayersOrdered()
    setAllPlayers(fresh)
    const valid = new Set(fresh.map((p) => p.id))
    setActiveIds((prev) => {
      try {
        const saved =
          prev.length > 0
            ? prev
            : JSON.parse(localStorage.getItem(LS_ACTIVE) ?? 'null') ?? fresh.map((p) => p.id)
        const cleaned = saved.filter((id) => valid.has(id))
        if (prev.length === 0 && !localStorage.getItem(LS_ACTIVE)) return fresh.map((p) => p.id)
        return cleaned
      } catch {
        return fresh.map((p) => p.id)
      }
    })
    return fresh
  }, [])

  useEffect(() => {
    const load = async () => {
      if (isSupabaseConfigured) {
        try {
          await fetchFreshPlayers()
        } catch (error) {
          setStatus('Crea la tabla players con el SQL de abajo: ' + error.message)
        }
      } else {
        try {
          const raw = localStorage.getItem(LS_PLAYERS)
          if (raw) {
            const list = JSON.parse(raw)
            setAllPlayers(list)
            const savedActive = localStorage.getItem(LS_ACTIVE)
            if (savedActive) {
              const valid = new Set(list.map((p) => p.id))
              setActiveIds(JSON.parse(savedActive).filter((id) => valid.has(id)))
            } else {
              setActiveIds(list.map((p) => p.id))
            }
          }
        } catch {}
      }
    }
    load()

    if (!isSupabaseConfigured) return
    const onFocus = () => {
      fetchFreshPlayers().catch(() => {})
    }
    window.addEventListener('focus', onFocus)
    const channel = subscribeToPlayers(() => {
      fetchFreshPlayers().catch(() => {})
    })
    return () => {
      window.removeEventListener('focus', onFocus)
      unsubscribeFromPlayers(channel)
    }
  }, [fetchFreshPlayers, setStatus])

  useEffect(() => {
    if (!isSupabaseConfigured) {
      localStorage.setItem(LS_PLAYERS, JSON.stringify(allPlayers))
    }
  }, [allPlayers])

  useEffect(() => {
    localStorage.setItem(LS_ACTIVE, JSON.stringify(activeIds))
  }, [activeIds])

  const removeFromMatchSilent = (id) => {
    setActiveIds((prev) => prev.filter((x) => x !== id))
    setTeamA((t) => t.filter((p) => p.id !== id))
    setTeamB((t) => t.filter((p) => p.id !== id))
  }

  const addPlayer = async (e) => {
    e.preventDefault()
    if (!requireAdmin()) return
    const clean = name.trim()
    if (!clean) return
    setStatus('')
    let list = allPlayers
    if (isSupabaseConfigured) {
      try {
        list = await fetchFreshPlayers()
      } catch (err) {
        setStatus(err.message)
        return
      }
    }
    const currentActive = isSupabaseConfigured
      ? (() => {
          try {
            const raw = localStorage.getItem(LS_ACTIVE)
            if (raw == null) return list.map((p) => p.id)
            return JSON.parse(raw).filter((id) => list.some((p) => p.id === id))
          } catch {
            return list.map((p) => p.id)
          }
        })()
      : activeIds

    const existing = list.find((p) => p.name.toLowerCase() === clean.toLowerCase())
    if (existing) {
      if (!currentActive.includes(existing.id) && currentActive.length < MAX_TOTAL) {
        setActiveIds([...currentActive, existing.id])
      }
      setStatus(`"${existing.name}" ya está registrado.`)
      setName('')
      return
    }
    if (isSupabaseConfigured) {
      const { data, error } = await insertPlayerInDb(clean)
      if (error) {
        if (error.code === '23505') {
          try {
            const fresh = await fetchFreshPlayers()
            const dup = fresh.find((p) => p.name.toLowerCase() === clean.toLowerCase())
            if (dup) {
              if (currentActive.length < MAX_TOTAL) {
                setActiveIds((prev) => (prev.includes(dup.id) ? prev : [...prev, dup.id]))
              }
              setStatus(`"${dup.name}" ya está registrado.`)
              setName('')
              return
            }
          } catch {}
        }
        setStatus(error.message)
      } else if (data && data[0]) {
        setAllPlayers((prev) => [...prev, data[0]])
        if (currentActive.length < MAX_TOTAL) {
          setActiveIds((prev) => [...prev, data[0].id])
        }
        setStatus(`Jugador "${data[0].name}" registrado.`)
      }
    } else {
      const np = { id: uid(), name: clean, wins: 0, losses: 0, points: 400, streak: 0, pentakills: 0, mmr: 1000 }
      setAllPlayers((prev) => [...prev, np])
      if (currentActive.length < MAX_TOTAL) {
        setActiveIds((prev) => [...prev, np.id])
      }
      setStatus(`Jugador "${np.name}" registrado.`)
    }
    setName('')
  }

  const removeFromMatch = (id) => {
    if (!requireAdmin()) return
    removeFromMatchSilent(id)
  }

  const joinMatch = (id) => {
    if (!requireAdmin()) return
    if (activePlayers.length >= MAX_TOTAL) {
      setStatus(`Partido lleno: máximo ${MAX_TOTAL}`)
      return
    }
    setActiveIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  const requestDeleteFromRanking = (id, playerName, wins = 0, losses = 0) => {
    if (!requireAdmin()) return
    setDeleteTarget({ id, name: playerName, wins, losses })
  }

  const confirmDeleteFromRanking = async (typedName = '') => {
    if (!deleteTarget) return
    const { id, name: playerName, wins, losses } = deleteTarget
    if (wins + losses > 0 && typedName.trim() !== playerName) {
      setStatus(`Borrado cancelado: el nombre no coincide ("${playerName}").`)
      setDeleteTarget(null)
      return
    }
    setDeleteTarget(null)
    if (isSupabaseConfigured) {
      const { error } = await deletePlayerInDb(id)
      if (error) {
        setStatus(error.message)
        return
      }
      try {
        await fetchFreshPlayers()
      } catch (err) {
        setStatus(err.message)
      }
      removeFromMatchSilent(id)
    } else {
      removeFromMatchSilent(id)
      setAllPlayers((prev) => prev.filter((p) => p.id !== id))
    }
  }

  return {
    allPlayers,
    setAllPlayers,
    activeIds,
    activePlayers,
    inactivePlayers,
    name,
    setName,
    deleteTarget,
    setDeleteTarget,
    fetchFreshPlayers,
    addPlayer,
    removeFromMatch,
    joinMatch,
    requestDeleteFromRanking,
    confirmDeleteFromRanking,
  }
}
