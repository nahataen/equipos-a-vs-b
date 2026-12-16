import { isSupabaseConfigured } from '../lib/supabase.js'
import { MIN_GAMES } from '../utils/ranking.js'
import { RankingRow } from './RankingRow.jsx'

export function RankingCard({
  ranking,
  placement,
  activeIds,
  isAdmin,
  onRefresh,
  onAvatarClick,
  onBumpPenta,
  onRequestDelete,
}) {
  return (
    <section id="ranking" className="lg-panel lg-panel-grow lg-ranking-panel">
      <div className="lg-panel-head">
        <div className="lg-panel-title-wrap">
          <span className="material-symbols-rounded lg-panel-icon" aria-hidden="true">leaderboard</span>
          <h2>Ranking histórico</h2>
        </div>
        {isSupabaseConfigured && (
          <button
            type="button"
            onClick={onRefresh}
            className="lg-btn lg-btn-ghost lg-btn-icon"
            title="Recargar desde la base de datos"
            aria-label="Recargar ranking"
          >
            <span className="material-symbols-rounded">refresh</span>
          </button>
        )}
      </div>

      <p className="lg-subtitle">
        El historial se conserva aunque salgan del partido. Victoria +30 LP, derrota −15 LP (rachas +35 / −12 / −20).
      </p>

      {ranking.length === 0 && placement.length === 0 ? (
        <p className="lg-empty-note">Sin jugadores registrados aún. Regístralos en el apartado Añadir jugadores.</p>
      ) : (
        <div className="lg-ranking-scroll">
          {ranking.length > 0 && (
            <div className="lg-rank-list">
              {ranking.map((p, i) => (
                <RankingRow
                  key={p.id}
                  player={p}
                  posLabel={String(i + 1)}
                  index={i}
                  unplaced={false}
                  isActive={activeIds.includes(p.id)}
                  isAdmin={isAdmin}
                  onAvatarClick={onAvatarClick}
                  onBumpPenta={onBumpPenta}
                  onRequestDelete={onRequestDelete}
                />
              ))}
            </div>
          )}

          {placement.length > 0 && (
            <div className={ranking.length > 0 ? 'lg-subsection' : ''}>
              <p className="lg-subsection-label">
                En colocación (mínimo {MIN_GAMES} partidas para entrar a la tabla)
              </p>
              <div className="lg-rank-list">
                {placement.map((p, i) => (
                  <RankingRow
                    key={p.id}
                    player={p}
                    posLabel="·"
                    index={i}
                    unplaced
                    isActive={activeIds.includes(p.id)}
                    isAdmin={isAdmin}
                    onAvatarClick={onAvatarClick}
                    onBumpPenta={onBumpPenta}
                    onRequestDelete={onRequestDelete}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
