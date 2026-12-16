import { LP_LOSS, LP_WIN, LOSS_PTS, WIN_PTS } from '../utils/ranking.js'
import { PlayerAvatarThumb } from './PlayerAvatarThumb.jsx'
import '../styles/winner.css'

const resolveEntryPlayers = (ids = [], names = [], playerMap) => {
  if (ids.length > 0) {
    return ids.map((id, idx) => playerMap.get(id) ?? { id, name: names[idx] ?? 'Jugador' })
  }
  return names.map((name, idx) => ({ id: `${name}-${idx}`, name }))
}

export function WinnerCard({
  allPlayers = [],
  teamA,
  teamB,
  lastWinner,
  winHistory,
  isAdmin,
  onRegisterWin,
  onRequestUndo,
}) {
  const latest = winHistory[0]
  const playerMap = new Map(allPlayers.map((p) => [p.id, p]))
  const showFeaturedBanner = Boolean(latest && (lastWinner || teamA.length === 0))
  const featuredSide = lastWinner ?? latest?.winner

  const liveWinners = lastWinner ? (lastWinner === 'A' ? teamA : teamB) : []
  const liveLosers = lastWinner ? (lastWinner === 'A' ? teamB : teamA) : []

  const winners =
    liveWinners.length > 0
      ? liveWinners.map((p) => playerMap.get(p.id) ?? p)
      : resolveEntryPlayers(latest?.ids, latest?.names, playerMap)

  const losers =
    liveLosers.length > 0
      ? liveLosers.map((p) => playerMap.get(p.id) ?? p)
      : resolveEntryPlayers(latest?.loserIds, latest?.loserNames, playerMap)

  const formatDeltaSummary = (arr, fallback) => {
    if (arr.length === 0) return `${fallback > 0 ? '+' : ''}${fallback}`
    const vals = [...new Set(arr.map((p) => latest?.deltas?.[p.id] ?? fallback))]
    return vals.map((v) => `${v > 0 ? '+' : ''}${v}`).join('/')
  }

  const formatHistoryDelta = (h) => {
    if (h.deltas && h.ids?.length) {
      return [...new Set(h.ids.map((id) => h.deltas[id]).filter((v) => v !== undefined))]
        .map((v) => `${v > 0 ? '+' : ''}${v}`)
        .join('/')
    }
    return `+${h.deltaW ?? WIN_PTS}/−${-(h.deltaL ?? -LOSS_PTS)}`
  }

  const historyItems = showFeaturedBanner ? winHistory.slice(1) : winHistory

  return (
    <section className="lg-panel lg-winner-panel">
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

      {showFeaturedBanner && (
        <div className={`lg-winner-banner ${lastWinner ? 'lg-confetti' : 'is-saved'}`}>
          {lastWinner && (
            <span className="lg-confetti-particles" aria-hidden="true">
              {Array.from({ length: 14 }).map((_, k) => (
                <i
                  key={k}
                  style={{ left: `${(k * 67) % 100}%`, animationDelay: `${(k % 7) * 0.14}s` }}
                />
              ))}
            </span>
          )}

          <div className="lg-winner-top">
            <span className="material-symbols-rounded lg-winner-icon" aria-hidden="true">
              {lastWinner ? 'celebration' : 'emoji_events'}
            </span>
            <div className="lg-winner-heading">
              <strong>
                {lastWinner
                  ? `¡Victoria del Equipo ${featuredSide}!`
                  : `Último resultado · Equipo ${featuredSide}`}
              </strong>
              <span className="lg-winner-sub lg-num">
                Ganadores ({formatDeltaSummary(winners, latest?.deltaW ?? LP_WIN)} LP) · Perdedores ({formatDeltaSummary(losers, latest?.deltaL ?? -LP_LOSS)} LP)
              </span>
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onRequestUndo(latest)}
                className="lg-btn lg-btn-glass lg-btn-sm"
                title="Deshacer este registro"
              >
                <span className="material-symbols-rounded">undo</span>
                <span>Deshacer</span>
              </button>
            )}
          </div>

          <div className="lg-winner-players">
            {winners.map((p) => {
              const delta = latest?.deltas?.[p.id] ?? latest?.deltaW ?? LP_WIN
              return (
                <div key={p.id} className="lg-winner-chip">
                  <PlayerAvatarThumb player={p} size="xs" />
                  <span className="lg-winner-chip-name">{p.name}</span>
                  <span className="lg-winner-chip-lp lg-num">+{delta} LP</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {historyItems.length > 0 && (
        <div className="lg-subsection">
          <p className="lg-subsection-label">Historial reciente</p>
          <div className="lg-history-list">
            {historyItems.map((h) => {
              const rowWinners = resolveEntryPlayers(h.ids, h.names, playerMap)
              return (
                <div key={h.key} className="lg-history-row">
                  <div className="lg-history-head">
                    <span className="material-symbols-rounded lg-history-icon" aria-hidden="true">history</span>
                    <div className="lg-history-meta">
                      <span className={`lg-history-team is-${String(h.winner ?? '').toLowerCase()}`}>
                        Equipo {h.winner}
                      </span>
                      <span className="lg-history-deltas lg-num">{formatHistoryDelta(h)} LP</span>
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onRequestUndo(h)}
                        className="lg-btn lg-btn-ghost lg-btn-icon lg-history-undo"
                        title="Deshacer este registro"
                        aria-label="Deshacer este registro"
                      >
                        <span className="material-symbols-rounded">undo</span>
                      </button>
                    )}
                  </div>

                  <div className="lg-history-winners">
                    {rowWinners.map((p) => (
                      <div key={p.id} className="lg-history-chip">
                        <PlayerAvatarThumb player={p} size="xs" />
                        <span className="lg-history-chip-name">{p.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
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
