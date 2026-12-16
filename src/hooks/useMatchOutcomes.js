import { useEffect, useRef, useState } from 'react'
import { isSupabaseConfigured } from '../lib/supabase.js'
import { fetchPlayersOrdered, safeUpdate } from '../services/playersApi.js'
import { isSchemaCacheError } from '../services/playersApi.js'
import {
  LP_LOSS,
  LP_WIN,
  LS_HISTORY,
  getLosses,
  getMmr,
  getPuntos,
  getStreak,
  lpForLoss,
  lpForWin,
  nextStreakOnLoss,
  nextStreakOnWin,
  shuffle,
  uid,
} from '../utils/ranking.js'

export function useMatchOutcomes({
  allPlayers,
  setAllPlayers,
  activePlayers,
  teamA,
  setTeamA,
  teamB,
  setTeamB,
  requireAdmin,
  setStatus,
}) {
  const [spinning, setSpinning] = useState(false)
  const [lastWinner, setLastWinner] = useState(null)
  const [undoTarget, setUndoTarget] = useState(null)
  const [winHistory, setWinHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(LS_HISTORY) ?? '[]')
    } catch {
      return []
    }
  })
  const spinTimerRef = useRef(null)

  useEffect(() => {
    localStorage.setItem(LS_HISTORY, JSON.stringify(winHistory.slice(0, 10)))
  }, [winHistory])

  useEffect(() => {
    return () => {
      if (spinTimerRef.current) clearInterval(spinTimerRef.current)
    }
  }, [])

  const clearTeams = () => {
    if (!requireAdmin()) return
    setTeamA([])
    setTeamB([])
    setLastWinner(null)
  }

  const assignBalanced = () => {
    if (!requireAdmin()) return
    if (activePlayers.length < 2) {
      setStatus('Agrega al menos 2 jugadores al partido (1v1 mínimo)')
      return
    }
    setStatus('')
    setLastWinner(null)
    const sorted = [...activePlayers].sort((a, b) => getMmr(b) - getMmr(a))
    const A = []
    const B = []
    sorted.forEach((p, idx) => {
      const pairEven = Math.floor(idx / 2) % 2 === 0
      const first = idx % 2 === 0
      const toA = pairEven ? first : !first
      ;(toA ? A : B).push(p)
    })
    setTeamA(A)
    setTeamB(B)
    const avg = (t) => Math.round(t.reduce((a, p) => a + getPuntos(p), 0) / t.length)
    setStatus(`Nivel parejo: A ~${avg(A)} pts vs B ~${avg(B)} pts`)
  }

  const assignRandom = () => {
    if (!requireAdmin()) return
    if (activePlayers.length < 2) {
      setStatus('Agrega al menos 2 jugadores al partido (1v1 mínimo)')
      return
    }
    if (spinTimerRef.current) clearInterval(spinTimerRef.current)
    setStatus('')
    setSpinning(true)
    setLastWinner(null)
    let ticks = 0
    spinTimerRef.current = setInterval(() => {
      const s = shuffle(activePlayers)
      const mid = Math.ceil(s.length / 2)
      setTeamA(s.slice(0, mid))
      setTeamB(s.slice(mid))
      ticks++
      if (ticks >= 8) {
        clearInterval(spinTimerRef.current)
        spinTimerRef.current = null
        const final = shuffle(activePlayers)
        const m = Math.ceil(final.length / 2)
        setTeamA(final.slice(0, m))
        setTeamB(final.slice(m))
        setSpinning(false)
      }
    }, 110)
  }

  const registerWin = async (winner) => {
    if (!requireAdmin()) return false
    const winners = winner === 'A' ? teamA : teamB
    const losers = winner === 'A' ? teamB : teamA
    if (winners.length === 0) return false
    setLastWinner(winner)
    const deltas = {}
    for (const p of winners) deltas[p.id] = lpForWin(getStreak(p))
    for (const p of losers) deltas[p.id] = -lpForLoss(getStreak(p))
    const entry = {
      key: uid() + Date.now().toString(36),
      winner,
      ids: winners.map((p) => p.id),
      loserIds: losers.map((p) => p.id),
      names: winners.map((p) => p.name),
      loserNames: losers.map((p) => p.name),
      prevStreaks: Object.fromEntries(allPlayers.map((p) => [p.id, getStreak(p)])),
      deltas,
      deltaW: winners.length ? Math.max(...winners.map((p) => deltas[p.id])) : LP_WIN,
      deltaL: losers.length ? Math.min(...losers.map((p) => deltas[p.id])) : -LP_LOSS,
      at: new Date().toISOString(),
    }
    const nextMmrOf = (p, d) => Math.max(0, getMmr(p) + d)
    const applyRanked = (list) =>
      list.map((p) => {
        if (entry.ids.includes(p.id)) {
          const m = nextMmrOf(p, deltas[p.id])
          return { ...p, wins: (p.wins ?? 0) + 1, mmr: m, points: m - 600, streak: nextStreakOnWin(getStreak(p)) }
        }
        if (entry.loserIds.includes(p.id)) {
          const m = nextMmrOf(p, deltas[p.id])
          return { ...p, losses: getLosses(p) + 1, mmr: m, points: m - 600, streak: nextStreakOnLoss(getStreak(p)) }
        }
        return p
      })

    if (isSupabaseConfigured) {
      for (const p of winners) {
        const next = nextMmrOf(p, deltas[p.id])
        const { error } = await safeUpdate(
          p.id,
          { wins: (p.wins ?? 0) + 1, mmr: next, points: next - 600, streak: nextStreakOnWin(getStreak(p)) },
          { wins: (p.wins ?? 0) + 1 }
        )
        if (error && !isSchemaCacheError(error)) setStatus(error.message)
      }
      for (const p of losers) {
        const next = nextMmrOf(p, deltas[p.id])
        const { error } = await safeUpdate(
          p.id,
          { losses: getLosses(p) + 1, mmr: next, points: next - 600, streak: nextStreakOnLoss(getStreak(p)) },
          {}
        )
        if (error && !isSchemaCacheError(error)) setStatus(error.message)
      }
      const data = await fetchPlayersOrdered().catch(() => null)
      if (data) {
        setAllPlayers(data)
        const map = new Map(data.map((p) => [p.id, p]))
        setTeamA((t) => t.map((p) => map.get(p.id) ?? p))
        setTeamB((t) => t.map((p) => map.get(p.id) ?? p))
      }
    } else {
      const next = applyRanked(allPlayers)
      const map = new Map(next.map((p) => [p.id, p]))
      setAllPlayers(next)
      setTeamA((t) => t.map((p) => map.get(p.id) ?? p))
      setTeamB((t) => t.map((p) => map.get(p.id) ?? p))
    }
    setWinHistory((prev) => [entry, ...prev].slice(0, 10))
    return true
  }

  const undoWin = async (entry) => {
    if (!requireAdmin()) return
    const idSet = new Set(entry.ids)
    const loserSet = new Set(entry.loserIds ?? [])
    const prev = entry.prevStreaks ?? {}
    const restoreStreak = (p) => prev[p.id] ?? Math.max(0, getStreak(p) - (idSet.has(p.id) ? 1 : 0))
    const dOf = (p, fallback) => entry.deltas?.[p.id] ?? fallback
    const hasElo = entry.deltaW !== undefined && entry.deltaL !== undefined
    const backMmr = (p, d) => Math.max(0, getMmr(p) - d)

    if (isSupabaseConfigured) {
      for (const p of allPlayers.filter((p) => idSet.has(p.id))) {
        const nextMmr = backMmr(p, dOf(p, hasElo ? entry.deltaW : 30))
        const { error } = await safeUpdate(
          p.id,
          { wins: Math.max(0, (p.wins ?? 0) - 1), mmr: nextMmr, points: nextMmr - 600, streak: restoreStreak(p) },
          { wins: Math.max(0, (p.wins ?? 0) - 1) }
        )
        if (error && !isSchemaCacheError(error)) setStatus(error.message)
      }
      for (const p of allPlayers.filter((p) => loserSet.has(p.id))) {
        const nextMmr = backMmr(p, dOf(p, hasElo ? entry.deltaL : -15))
        const { error } = await safeUpdate(
          p.id,
          { losses: Math.max(0, getLosses(p) - 1), mmr: nextMmr, points: nextMmr - 600, streak: restoreStreak(p) },
          {}
        )
        if (error && !isSchemaCacheError(error)) setStatus(error.message)
      }
      const data = await fetchPlayersOrdered().catch(() => null)
      if (data) {
        setAllPlayers(data)
        const map = new Map(data.map((p) => [p.id, p]))
        setTeamA((t) => t.map((p) => map.get(p.id) ?? p))
        setTeamB((t) => t.map((p) => map.get(p.id) ?? p))
      }
    } else {
      const next = allPlayers.map((p) => {
        if (idSet.has(p.id)) {
          const m = backMmr(p, dOf(p, hasElo ? entry.deltaW : 30))
          return { ...p, wins: Math.max(0, (p.wins ?? 0) - 1), mmr: m, points: m - 600, streak: restoreStreak(p) }
        }
        if (loserSet.has(p.id)) {
          const m = backMmr(p, dOf(p, hasElo ? entry.deltaL : -15))
          return { ...p, losses: Math.max(0, getLosses(p) - 1), mmr: m, points: m - 600, streak: restoreStreak(p) }
        }
        return p
      })
      const map = new Map(next.map((p) => [p.id, p]))
      setAllPlayers(next)
      setTeamA((t) => t.map((p) => map.get(p.id) ?? p))
      setTeamB((t) => t.map((p) => map.get(p.id) ?? p))
    }
    setWinHistory((prevHist) => prevHist.filter((h) => h.key !== entry.key))
    setLastWinner(null)
    setStatus(`Se deshizo: Equipo ${entry.winner} (−1 win a: ${entry.names.join(', ')})`)
  }

  const requestUndoWin = (entry) => {
    if (!requireAdmin()) return
    setUndoTarget(entry)
  }

  const confirmUndoWin = async () => {
    if (!undoTarget) return
    const entry = undoTarget
    setUndoTarget(null)
    await undoWin(entry)
  }

  return {
    spinning,
    lastWinner,
    winHistory,
    undoTarget,
    setUndoTarget,
    clearTeams,
    assignBalanced,
    assignRandom,
    registerWin,
    requestUndoWin,
    confirmUndoWin,
  }
}
