import { supabase } from '../lib/supabase.js'

export const isSchemaCacheError = (error) => error?.code === 'PGRST204'

export const safeUpdate = async (id, full, minimal) => {
  const first = await supabase.from('players').update(full).eq('id', id)
  if (!first.error) return first
  if (isSchemaCacheError(first.error) && minimal) {
    if (Object.keys(minimal).length === 0) return { error: null }
    return await supabase.from('players').update(minimal).eq('id', id)
  }
  return first
}

export const fetchPlayersOrdered = async () => {
  const { data, error } = await supabase
    .from('players')
    .select('*')
    .order('created_at', { ascending: true })
  if (error) throw error
  return data ?? []
}

export const insertPlayerInDb = async (cleanName) => {
  const rankedPayload = {
    name: cleanName,
    wins: 0,
    losses: 0,
    points: 400,
    streak: 0,
    pentakills: 0,
    mmr: 1000,
  }
  let { data, error } = await supabase.from('players').insert(rankedPayload).select()
  if (error && isSchemaCacheError(error)) {
    ;({ data, error } = await supabase.from('players').insert({ name: cleanName, wins: 0 }).select())
  }
  return { data, error }
}

export const deletePlayerInDb = async (id) => {
  return await supabase.from('players').delete().eq('id', id)
}

export const updatePentasInDb = async (id, pentakills) => {
  return await supabase.from('players').update({ pentakills }).eq('id', id)
}

export const updateAvatarInDb = async (id, avatar) => {
  return await supabase.from('players').update({ avatar }).eq('id', id)
}

export const subscribeToPlayers = (onChange) => {
  try {
    return supabase
      .channel('players-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'players' }, onChange)
      .subscribe()
  } catch {
    return null
  }
}

export const unsubscribeFromPlayers = (channel) => {
  if (channel) {
    supabase.removeChannel(channel).catch(() => {})
  }
}
