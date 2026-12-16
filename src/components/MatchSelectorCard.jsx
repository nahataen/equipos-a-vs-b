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
  const handleToggle = (id, isSelected) => {
    if (!isAdmin) return
    if (isSelected) {
      onRemoveFromMatch(id)
    } else {
      onJoinMatch(id)
    }
  }

  return (
    <section className="lg-panel">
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
          ? 'Elige hasta 10 jugadores registrados para el partido actual (5 vs 5).'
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
        <div className="lg-selector-grid">
          {allPlayers.map((p) => {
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
    </section>
  )
}
