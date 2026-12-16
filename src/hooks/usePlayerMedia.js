import { isSupabaseConfigured } from '../lib/supabase.js'
import { updateAvatarInDb, updatePentasInDb } from '../services/playersApi.js'
import { compressAvatar, getPentas } from '../utils/ranking.js'

export function usePlayerMedia({ requireAdmin, setStatus, setAllPlayers, setTeamA, setTeamB }) {
  const bumpPenta = async (p, delta) => {
    if (!requireAdmin()) return
    const next = Math.max(0, getPentas(p) + delta)
    if (isSupabaseConfigured) {
      const { error } = await updatePentasInDb(p.id, next)
      if (error) {
        setStatus(
          error.message.includes('pentakills')
            ? 'Corre en Supabase → SQL: alter table players add column if not exists pentakills int default 0;'
            : error.message
        )
        return
      }
    }
    const applyTo = (list) => list.map((x) => (x.id === p.id ? { ...x, pentakills: next } : x))
    setAllPlayers((prev) => applyTo(prev))
    setTeamA((t) => applyTo(t))
    setTeamB((t) => applyTo(t))
  }

  const uploadAvatar = async (file, avatarFor) => {
    if (!file || !avatarFor) return
    if (!file.type.startsWith('image/')) {
      setStatus('El archivo debe ser una imagen')
      return
    }
    try {
      const dataUrl = await compressAvatar(file)
      const applyTo = (list) => list.map((p) => (p.id === avatarFor ? { ...p, avatar: dataUrl } : p))
      if (isSupabaseConfigured) {
        const { error } = await updateAvatarInDb(avatarFor, dataUrl)
        if (error) {
          setStatus(
            error.message.includes('avatar')
              ? 'Corre en Supabase → SQL: alter table players add column if not exists avatar text;'
              : error.message
          )
          return
        }
      }
      setAllPlayers((prev) => applyTo(prev))
      setTeamA((t) => applyTo(t))
      setTeamB((t) => applyTo(t))
      setStatus('Foto actualizada')
    } catch {
      setStatus('No se pudo leer la imagen')
    }
  }

  return { bumpPenta, uploadAvatar }
}
