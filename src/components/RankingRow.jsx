import {
  COLD_STREAK,
  HOT_STREAK,
  LP_LOSS,
  LP_LOSS_COLD,
  LP_WIN_HOT,
  MIN_GAMES,
  getLosses,
  getPentas,
  getPuntos,
  getRank,
  getStreak,
  rankLabel,
  rankShort,
} from '../utils/ranking.js'
import { RankEmblem } from './RankEmblem.jsx'

export function RankingRow({
  player: p,
  posLabel,
  index,
  unplaced,
  isActive,
  isAdmin,
  onAvatarClick,
  onBumpPenta,
  onRequestDelete,
}) {
  const pts = getPuntos(p)
  const r = getRank(pts)
  const w = p.wins ?? 0
  const l = getLosses(p)
  const st = getStreak(p)
  const pe = getPentas(p)
  const total = w + l
  const wr = total ? Math.round((w / total) * 100) : 0
  const onFire = st >= HOT_STREAK
  const onCold = st <= -COLD_STREAK
  const posClass = !unplaced && index < 3 ? `pos-${index + 1}` : ''
  const tierClass = unplaced ? 'tier-unplaced' : `tier-${r.name.toLowerCase()}`
  const isTop = !unplaced && index === 0

  return (
    <div
      className={`lg-rank-row ${tierClass} ${isTop ? 'is-top' : ''} ${onFire ? 'on-fire' : ''} ${onCold ? 'on-cold' : ''}`}
      style={{ animationDelay: `${Math.min(index, 10) * 0.04}s` }}
    >
      {isTop && (
        <span className="lg-sparks" aria-hidden="true">
          {Array.from({ length: 12 }).map((_, k) => (
            <i
              key={k}
              style={{
                left: `${(k * 37) % 92}%`,
                top: `${(k * 53) % 86}%`,
                animationDelay: `${(k % 8) * 0.3}s`,
              }}
            />
          ))}
        </span>
      )}

      <span className={`lg-pos lg-num ${posClass}`} title={unplaced ? 'En colocación' : `Puesto ${posLabel}`}>
        {posLabel}
      </span>

      <button
        type="button"
        onClick={() => onAvatarClick(p)}
        className="lg-avatar"
        title={isAdmin ? `Cambiar foto de ${p.name}` : p.name}
        aria-label={`Foto de ${p.name}`}
      >
        {p.avatar ? (
          <img src={p.avatar} alt={p.name} referrerPolicy="no-referrer" />
        ) : (
          <span className="lg-avatar-fallback">{p.name.charAt(0).toUpperCase()}</span>
        )}
        {isAdmin && (
          <span className="lg-avatar-edit" aria-hidden="true">
            <span className="material-symbols-rounded">photo_camera</span>
          </span>
        )}
      </button>

      <div className="lg-rank-info">
        <div className="lg-rank-name-line">
          {isAdmin || p.avatar ? (
            <button
              type="button"
              onClick={() => onAvatarClick(p)}
              className="lg-name-btn"
              title={isAdmin ? `Cambiar foto de ${p.name}` : 'Ver foto'}
            >
              {p.name}
            </button>
          ) : (
            <span className="lg-player-name">{p.name}</span>
          )}

          {onFire && (
            <span className="lg-streak is-fire lg-num" title={`Racha de ${st} victorias · gana +${LP_WIN_HOT} LP`}>
              <span className="material-symbols-rounded" aria-hidden="true">local_fire_department</span>
              x{st}
            </span>
          )}
          {st < 0 && (
            <span
              className="lg-streak is-cold lg-num"
              title={`Racha de ${-st} derrotas · pierde −${onCold ? LP_LOSS_COLD : LP_LOSS} LP`}
            >
              <span className="material-symbols-rounded" aria-hidden="true">ac_unit</span>
              x{-st}
            </span>
          )}
          {pe > 0 && (
            <span className="lg-penta-tag lg-num" title={`${pe} pentakills`}>
              <span className="material-symbols-rounded" aria-hidden="true">swords</span>
              Penta x{pe}
            </span>
          )}
          {!isActive && <span className="lg-out-tag">fuera</span>}
        </div>

        <div className="lg-rank-meta">
          <span className="lg-rank-tier">
            {unplaced ? `En colocación · ${total}/${MIN_GAMES}` : rankLabel(r)}
          </span>
          <span className="lg-meta-sep" aria-hidden="true">·</span>
          <span className="lg-stats-inline lg-num">
            <span className="is-win">{w}W</span>
            <span aria-hidden="true">/</span>
            <span className="is-loss">{l}L</span>
            <span aria-hidden="true">·</span>
            <span className="is-wr">{total ? `${wr}% WR` : '—'}</span>
          </span>
        </div>
      </div>

      <div className="lg-rank-actions">
        <div className="lg-tier-badge" title={unplaced ? 'Sin rango oficial' : rankLabel(r)}>
          <RankEmblem
            tier={unplaced ? 'unplaced' : r.name}
            size={30}
            title={unplaced ? 'En colocación' : rankLabel(r)}
          />
          <span className="lg-tier-label lg-num">
            {unplaced ? `${total}/${MIN_GAMES}` : rankShort(r)}
          </span>
        </div>

        {isAdmin && (
          <>
            <span className="lg-stepper" title="Contador de pentakills">
              <button
                type="button"
                onClick={() => onBumpPenta(p, -1)}
                aria-label={`Quitar pentakill a ${p.name}`}
              >
                −
              </button>
              <button
                type="button"
                onClick={() => onBumpPenta(p, 1)}
                aria-label={`Sumar pentakill a ${p.name}`}
              >
                +
              </button>
            </span>
            <button
              type="button"
              onClick={() => onRequestDelete(p.id, p.name, w, l)}
              className="lg-btn lg-btn-ghost lg-btn-icon"
              title="Borrar definitivo del ranking"
              aria-label={`Borrar a ${p.name} del ranking`}
            >
              <span className="material-symbols-rounded">delete</span>
            </button>
          </>
        )}
      </div>
    </div>
  )
}
