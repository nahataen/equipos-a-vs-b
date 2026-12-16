import { useState } from 'react'
import { MAX_TOTAL, getPuntos, getRank, rankShort } from '../utils/ranking.js'

function RosterAvatar({ player, isAdmin, onAvatarClick }) {
  const [imgFailed, setImgFailed] = useState(false)
  const hasAvatar = Boolean(player.avatar) && !imgFailed

  return (
    <button
      type="button"
      onClick={() => onAvatarClick?.(player)}
      className="lg-roster-avatar"
      title={isAdmin ? `Cambiar foto de ${player.name}` : hasAvatar ? `Ver foto de ${player.name}` : player.name}
      aria-label={`Foto de ${player.name}`}
    >
      {hasAvatar ? (
        <img
          src={player.avatar}
          alt={player.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span className="lg-roster-placeholder" aria-hidden="true">
          <span className="material-symbols-rounded">person</span>
        </span>
      )}
    </button>
  )
}

export function MatchRosterCard({
  activePlayers,
  inactivePlayers,
  mode,
  isAdmin,
  name,
  setName,
  onAddPlayer,
  onRemoveFromMatch,
  onJoinMatch,
  onAvatarClick,
}) {
  return (
    <section id="partido" className="lg-panel">
      <div className="lg-panel-head">
        <div className="lg-panel-title-wrap">
          <span className="material-symbols-rounded lg-panel-icon" aria-hidden="true">group_add</span>
          <h2>Partido actual</h2>
        </div>
        <span className="lg-meta-inline lg-num">
          {activePlayers.length}/{MAX_TOTAL}
          <span aria-hidden="true">·</span>
          {mode}
        </span>
      </div>

      <p className="lg-subtitle">
        {isAdmin
          ? 'Crea jugadores o incorpora del ranking. Quitar del partido conserva sus puntos.'
          : 'Modo lectura: inicia sesión como admin para editar la alineación.'}
      </p>

      <form onSubmit={onAddPlayer} className="lg-input-row">
        <div className="lg-field">
          <span className="material-symbols-rounded" aria-hidden="true">person_add</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nombre del jugador..."
            maxLength={20}
            disabled={!isAdmin}
            aria-label="Nombre del jugador"
          />
        </div>
        <button
          type="submit"
          className="lg-btn lg-btn-primary"
          disabled={!isAdmin}
          title={!isAdmin ? 'Solo admin' : 'Crear o entrar al partido'}
        >
          <span className="material-symbols-rounded">add</span>
          <span>Crear / Entrar</span>
        </button>
      </form>

      <div className="lg-roster-grid">
        {activePlayers.map((p) => (
          <div key={p.id} className="lg-roster-item">
            <RosterAvatar player={p} isAdmin={isAdmin} onAvatarClick={onAvatarClick} />
            <span className="lg-roster-name">{p.name}</span>
            <span className="lg-roster-rank">{rankShort(getRank(getPuntos(p)))}</span>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onRemoveFromMatch(p.id)}
                className="lg-icon-x"
                title="Quitar del partido (conserva ranking)"
                aria-label={`Quitar ${p.name} del partido`}
              >
                <span className="material-symbols-rounded">close</span>
              </button>
            )}
          </div>
        ))}
      </div>

      {activePlayers.length === 0 && (
        <p className="lg-empty-note">
          Sin jugadores en este partido. Incorpora desde el ranking o registra nuevos arriba.
        </p>
      )}

      {inactivePlayers.length > 0 && (
        <div className="lg-subsection">
          <p className="lg-subsection-label">Jugadores registrados disponibles</p>
          <div className="lg-roster-grid">
            {inactivePlayers.map((p) => (
              <div key={p.id} className="lg-roster-item is-inactive">
                <RosterAvatar player={p} isAdmin={isAdmin} onAvatarClick={onAvatarClick} />
                <span className="lg-roster-name">{p.name}</span>
                <span className="lg-roster-rank">{rankShort(getRank(getPuntos(p)))}</span>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => onJoinMatch(p.id)}
                    className="lg-icon-add"
                    title="Meter al partido"
                    aria-label={`Meter a ${p.name} al partido`}
                  >
                    <span className="material-symbols-rounded">add</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
