import { getPuntos } from '../utils/ranking.js'

function TeamRoster({ team, side, label }) {
  const avg = team.length > 0 ? Math.round(team.reduce((s, p) => s + getPuntos(p), 0) / team.length) : null
  return (
    <div className={`lg-team lg-team-${side}`}>
      <div className="lg-team-head">
        <h3>
          <span className="material-symbols-rounded" aria-hidden="true">shield</span>
          <span>{label}</span>
        </h3>
        <span className="lg-meta-inline lg-num">
          {team.length}
          {avg !== null && (
            <>
              <span aria-hidden="true">·</span>
              {avg} pts
            </>
          )}
        </span>
      </div>
      <div className="lg-team-players">
        {team.map((p) => (
          <div key={p.id} className="lg-team-player">
            {p.avatar ? (
              <img className="lg-team-avatar" src={p.avatar} alt={p.name} referrerPolicy="no-referrer" />
            ) : (
              <span className="lg-team-avatar-fallback" aria-hidden="true">
                {p.name.charAt(0).toUpperCase()}
              </span>
            )}
            <span className="lg-team-player-name">{p.name}</span>
            <span className="lg-team-player-pts lg-num">{getPuntos(p)}</span>
          </div>
        ))}
        {team.length === 0 && <p className="lg-team-empty">Esperando sorteo</p>}
      </div>
    </div>
  )
}

export function RouletteCard({
  activeCount,
  teamA,
  teamB,
  spinning,
  isAdmin,
  onClearTeams,
  onAssignRandom,
  onAssignBalanced,
}) {
  return (
    <section id="ruleta" className="lg-panel lg-roulette-panel">
      <div className="lg-panel-head">
        <div className="lg-panel-title-wrap">
          <span className="material-symbols-rounded lg-panel-icon" aria-hidden="true">casino</span>
          <h2>Ruleta de equipos</h2>
        </div>
        <button
          type="button"
          onClick={onClearTeams}
          className="lg-btn lg-btn-ghost lg-btn-sm"
          disabled={!isAdmin || (teamA.length === 0 && teamB.length === 0)}
          title="Limpiar equipos"
          aria-label="Limpiar equipos"
        >
          <span className="material-symbols-rounded">restart_alt</span>
          <span>Limpiar</span>
        </button>
      </div>

      <p className="lg-subtitle">Mezcla a los jugadores activos del partido (máximo 5 por lado).</p>

      <div className="lg-action-pair">
        <button
          type="button"
          onClick={onAssignRandom}
          disabled={spinning || activeCount < 2 || !isAdmin}
          className="lg-btn lg-btn-primary"
          title={!isAdmin ? 'Solo admin' : 'Sortear equipos aleatoriamente'}
        >
          <span className="material-symbols-rounded">{spinning ? 'progress_activity' : 'shuffle'}</span>
          <span>{spinning ? 'Girando...' : 'Equipos random'}</span>
        </button>
        <button
          type="button"
          onClick={onAssignBalanced}
          disabled={spinning || activeCount < 2 || !isAdmin}
          className="lg-btn lg-btn-glass"
          title={isAdmin ? 'Reparte por nivel (MMR) para un partido parejo' : 'Solo admin'}
        >
          <span className="material-symbols-rounded">balance</span>
          <span>Balancear por nivel</span>
        </button>
      </div>

      <div className={`lg-arena ${spinning ? 'is-spinning' : ''}`}>
        <TeamRoster team={teamA} side="a" label="Equipo A" />
        <div className="lg-vs" aria-hidden="true">VS</div>
        <TeamRoster team={teamB} side="b" label="Equipo B" />
      </div>
    </section>
  )
}
