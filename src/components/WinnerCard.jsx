import { LP_LOSS, LP_WIN, LOSS_PTS, WIN_PTS } from '../utils/ranking.js'

export function WinnerCard({
  teamA,
  teamB,
  lastWinner,
  winHistory,
  isAdmin,
  onRegisterWin,
  onUndoWin,
}) {
  const formatDeltaSummary = (arr, fallback) => {
    const vals = [...new Set(arr.map((p) => winHistory[0]?.deltas?.[p.id] ?? fallback))]
    return vals.map((v) => `${v > 0 ? '+' : ''}${v}`).join('/')
  }

  const winners = lastWinner === 'A' ? teamA : teamB
  const losers = lastWinner === 'A' ? teamB : teamA

  return (
    <section className="lg-panel">
      <div className="lg-panel-head">
        <div className="lg-panel-title-wrap">
          <span className="material-symbols-rounded lg-panel-icon" aria-hidden="true">emoji_events</span>
          <h2>Resultado del partido</h2>
        </div>
      </div>

      {teamA.length === 0 ? (
        <p className="lg-empty-note">Primero asigna los equipos en la ruleta para registrar al ganador.</p>
      ) : (
        <div className="lg-action-pair">
          <button
            type="button"
            onClick={() => onRegisterWin('A')}
            className="lg-btn lg-btn-team-a"
            disabled={!isAdmin}
            title={!isAdmin ? 'Solo admin' : 'Registrar victoria del Equipo A'}
          >
            <span className="material-symbols-rounded">trophy</span>
            <span>Ganó Equipo A</span>
          </button>
          <button
            type="button"
            onClick={() => onRegisterWin('B')}
            className="lg-btn lg-btn-team-b"
            disabled={!isAdmin}
            title={!isAdmin ? 'Solo admin' : 'Registrar victoria del Equipo B'}
          >
            <span className="material-symbols-rounded">trophy</span>
            <span>Ganó Equipo B</span>
          </button>
        </div>
      )}

      {!isAdmin && teamA.length > 0 && (
        <p className="lg-subtitle" style={{ marginTop: 10 }}>Solo el admin registra el resultado oficial.</p>
      )}

      {lastWinner && winHistory.length > 0 && (
        <div className="lg-winner-banner lg-confetti">
          <span className="lg-confetti-particles" aria-hidden="true">
            {Array.from({ length: 14 }).map((_, k) => (
              <i
                key={k}
                style={{ left: `${(k * 67) % 100}%`, animationDelay: `${(k % 7) * 0.14}s` }}
              />
            ))}
          </span>
          <span className="material-symbols-rounded lg-winner-icon" aria-hidden="true">celebration</span>
          <div className="lg-winner-copy">
            <strong>¡Victoria del Equipo {lastWinner}!</strong>
            <div className="lg-winner-deltas">
              <span className="lg-num">
                {formatDeltaSummary(winners, LP_WIN)} LP: {winners.map((p) => p.name).join(', ')}
              </span>
              <span className="lg-num">
                {formatDeltaSummary(losers, -LP_LOSS)} LP: {losers.map((p) => p.name).join(', ') || '—'}
              </span>
            </div>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => onUndoWin(winHistory[0])}
              className="lg-btn lg-btn-glass lg-btn-sm"
              title="Deshacer este registro"
            >
              <span className="material-symbols-rounded">undo</span>
              <span>Deshacer</span>
            </button>
          )}
        </div>
      )}

      {isAdmin && winHistory.length > 1 && (
        <div className="lg-subsection">
          <p className="lg-subsection-label">Historial reciente</p>
          <div className="lg-history-list">
            {winHistory.slice(1).map((h) => (
              <div key={h.key} className="lg-history-row">
                <span className="material-symbols-rounded lg-history-icon" aria-hidden="true">history</span>
                <span className="lg-history-text">
                  Equipo {h.winner}{' '}
                  <span className="lg-num">
                    {h.deltas
                      ? [...new Set(h.ids.map((id) => h.deltas[id]))]
                          .map((v) => `${v > 0 ? '+' : ''}${v}`)
                          .join('/')
                      : `+${h.deltaW ?? WIN_PTS}/−${-(h.deltaL ?? -LOSS_PTS)}`}
                  </span>{' '}
                  · {h.names.join(', ')}
                </span>
                <button
                  type="button"
                  onClick={() => onUndoWin(h)}
                  className="lg-btn lg-btn-ghost lg-btn-icon"
                  title="Deshacer este registro"
                  aria-label="Deshacer este registro"
                >
                  <span className="material-symbols-rounded">undo</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {isAdmin && winHistory.length === 0 && !lastWinner && teamA.length > 0 && (
        <p className="lg-empty-note" style={{ marginTop: 12 }}>
          Si te equivocas de equipo al registrar, puedes deshacer el cambio de inmediato.
        </p>
      )}
    </section>
  )
}
