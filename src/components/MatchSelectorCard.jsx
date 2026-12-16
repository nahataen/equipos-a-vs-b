import { useMemo, useState } from 'react'
import { MAX_TOTAL, getPuntos, getRank, rankShort } from '../utils/ranking.js'
import { PlayerAvatarThumb } from './PlayerAvatarThumb.jsx'

export function MatchSelectorCard({
  allPlayers,
  activeIds,
  activeCount,
  mode,
  isAdmin,
  onJoinMatch,
  onRemoveFromMatch,
  onGoToAddPlayers,
}) {
  const [query, setQuery] = useState('')

  const filteredPlayers = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return allPlayers
    return allPlayers.filter((p) => p.name.toLowerCase().includes(q))
  }, [allPlayers, query])

  const handleToggle = (id, isSelected) => {
    if (!isAdmin) return
    if (isSelected) {
      onRemoveFromMatch(id)
    } else {
      onJoinMatch(id)
    }
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (!isAdmin) return
    const q = query.trim().toLowerCase()
    if (!q || filteredPlayers.length === 0) return
    const exact = filteredPlayers.find((p) => p.name.toLowerCase() === q)
    const target = exact || (filteredPlayers.length === 1 ? filteredPlayers[0] : null)
    if (target) {
      if (!activeIds.includes(target.id)) {
        onJoinMatch(target.id)
      }
      setQuery('')
    }
  }

  return (
    <section className="lg-panel lg-panel-grow lg-selector-panel">
      <div className="lg-panel-head">
        <div className="lg-panel-title-wrap">
          <span className="material-symbols-rounded lg-panel-icon" aria-hidden="true">how_to_reg</span>
          <h2>Seleccionar jugadores</h2>
        </div>
        <span className="lg-meta-inline lg-num">
          {activeCount}/{MAX_TOTAL}
          <span aria-hidden="true">·</span>
          {mode}
        </span>
      </div>

      <p className="lg-subtitle">
        {isAdmin
          ? 'Busca por nombre o toca un jugador para meterlo o sacarlo del partido (5 vs 5).'
          : 'Jugadores seleccionados para la ruleta de este partido.'}
      </p>

      {allPlayers.length === 0 ? (
        <div className="lg-empty-box">
          <p className="lg-empty-note">No hay jugadores registrados todavía.</p>
          <button type="button" onClick={onGoToAddPlayers} className="lg-btn lg-btn-glass lg-btn-sm">
            <span className="material-symbols-rounded">person_add</span>
            <span>Ir a Añadir jugadores</span>
          </button>
        </div>
      ) : (
        <>
          <form onSubmit={handleSearchSubmit} className="lg-selector-search">
            <div className="lg-field lg-search-field">
              <span className="material-symbols-rounded" aria-hidden="true">search</span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar jugador por nombre..."
                aria-label="Buscar jugador por nombre"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="lg-pw-toggle"
                  title="Limpiar búsqueda"
                  aria-label="Limpiar búsqueda"
                >
                  <span className="material-symbols-rounded">close</span>
                </button>
              )}
            </div>
          </form>

          <div className="lg-selector-scroll">
            {filteredPlayers.length === 0 ? (
              <p className="lg-empty-note">No se encontró ningún jugador con "{query.trim()}".</p>
            ) : (
              <div className="lg-selector-grid">
                {filteredPlayers.map((p) => {
                  const isSelected = activeIds.includes(p.id)
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleToggle(p.id, isSelected)}
                      disabled={!isAdmin}
                      aria-pressed={isSelected}
                      className={`lg-selector-item ${isSelected ? 'is-selected' : ''}`}
                      title={
                        !isAdmin
                          ? p.name
                          : isSelected
                            ? `Quitar a ${p.name} del partido`
                            : `Seleccionar a ${p.name} para jugar`
                      }
                    >
                      <PlayerAvatarThumb player={p} size="sm" />
                      <span className="lg-selector-text">
                        <span className="lg-selector-name">{p.name}</span>
                        <span className="lg-selector-rank">{rankShort(getRank(getPuntos(p)))}</span>
                      </span>
                      <span className="material-symbols-rounded lg-selector-check" aria-hidden="true">
                        {isSelected ? 'check_circle' : 'radio_button_unchecked'}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  )
}
