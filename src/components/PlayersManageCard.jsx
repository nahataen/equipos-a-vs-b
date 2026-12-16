import { getLosses, getPuntos, getRank, rankShort } from '../utils/ranking.js'
import { PlayerAvatarThumb } from './PlayerAvatarThumb.jsx'

export function PlayersManageCard({
  allPlayers,
  isAdmin,
  name,
  setName,
  onAddPlayer,
  onAvatarClick,
  onRequestDelete,
}) {
  return (
    <section className="lg-panel">
      <div className="lg-panel-head">
        <div className="lg-panel-title-wrap">
          <span className="material-symbols-rounded lg-panel-icon" aria-hidden="true">person_add</span>
          <h2>Añadir jugadores</h2>
        </div>
        <span className="lg-meta-inline lg-num">
          {allPlayers.length} registrados
        </span>
      </div>

      <p className="lg-subtitle">
        {isAdmin
          ? 'Registra nuevos jugadores y asigna o actualiza su foto de perfil.'
          : 'Modo lectura: inicia sesión como admin para registrar jugadores o cambiar fotos.'}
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
          title={!isAdmin ? 'Solo admin' : 'Registrar jugador'}
        >
          <span className="material-symbols-rounded">add</span>
          <span>Registrar</span>
        </button>
      </form>

      {allPlayers.length === 0 ? (
        <p className="lg-empty-note">Aún no hay jugadores registrados.</p>
      ) : (
        <div className="lg-manage-grid">
          {allPlayers.map((p) => {
            const w = p.wins ?? 0
            const l = getLosses(p)
            const pts = getPuntos(p)
            const rank = rankShort(getRank(pts))
            return (
              <div key={p.id} className="lg-manage-card">
                <button
                  type="button"
                  onClick={() => onAvatarClick(p)}
                  className="lg-manage-avatar-btn"
                  title={isAdmin ? `Cambiar foto de ${p.name}` : p.avatar ? `Ver foto de ${p.name}` : p.name}
                  aria-label={isAdmin ? `Cambiar foto de ${p.name}` : `Foto de ${p.name}`}
                >
                  <PlayerAvatarThumb player={p} size="lg" />
                </button>

                <div className="lg-manage-info">
                  <span className="lg-manage-name">{p.name}</span>
                  <span className="lg-manage-meta">
                    <span className="lg-manage-rank">{rank}</span>
                    <span aria-hidden="true">·</span>
                    <span className="lg-num">{w}W / {l}L</span>
                  </span>
                </div>

                {isAdmin && (
                  <div className="lg-manage-actions">
                    <button
                      type="button"
                      onClick={() => onAvatarClick(p)}
                      className="lg-card-action"
                      title={`Cambiar foto de ${p.name}`}
                      aria-label={`Cambiar foto de ${p.name}`}
                    >
                      <span className="material-symbols-rounded">photo_camera</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestDelete(p.id, p.name, w, l)}
                      className="lg-card-action is-danger"
                      title={`Borrar a ${p.name}`}
                      aria-label={`Borrar a ${p.name}`}
                    >
                      <span className="material-symbols-rounded">delete</span>
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
