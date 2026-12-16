import { useMemo, useState } from 'react'
import { ROLE_OPTIONS } from '../services/championsApi.js'
import { MAX_BANS_PER_TEAM } from '../hooks/useChampionBans.js'
import '../styles/bans.css'
import '../styles/bans-grid.css'

function ChampPortrait({ src, name }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return <span className="material-symbols-rounded" aria-hidden="true">person</span>
  }
  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  )
}

function BanTeamColumn({ side, label, list, isActive, onSelectSide, onRemoveBan }) {
  const slots = Array.from({ length: MAX_BANS_PER_TEAM }, (_, idx) => list[idx] ?? null)

  return (
    <div className={`lg-ban-team lg-ban-team-${side.toLowerCase()} ${isActive ? 'is-active' : ''}`}>
      <button
        type="button"
        className="lg-ban-team-head"
        onClick={() => onSelectSide(side)}
        aria-pressed={isActive}
      >
        <span className="lg-ban-team-title">
          <span className="material-symbols-rounded" aria-hidden="true">shield</span>
          <span>{label}</span>
        </span>
        <span className="lg-ban-team-hint lg-num">
          {isActive ? 'Baneando · ' : ''}
          {list.length}/{MAX_BANS_PER_TEAM}
        </span>
      </button>

      <div className="lg-ban-slots">
        {slots.map((champ, idx) => (
          <button
            key={champ ? champ.id : `empty-${side}-${idx}`}
            type="button"
            className={`lg-ban-slot ${champ ? 'is-filled' : ''}`}
            onClick={() => {
              if (champ) {
                onRemoveBan(side, champ.id)
              } else {
                onSelectSide(side)
              }
            }}
            title={champ ? `Quitar baneo a ${champ.name}` : `Elegir baneo para ${label}`}
          >
            <span className="lg-ban-slot-img-wrap">
              {champ ? (
                <>
                  <ChampPortrait src={champ.iconUrl} name={champ.name} />
                  <span className="lg-ban-slot-slash" aria-hidden="true">
                    <span className="material-symbols-rounded">close</span>
                  </span>
                </>
              ) : (
                <span className="material-symbols-rounded lg-ban-slot-empty-icon" aria-hidden="true">
                  block
                </span>
              )}
            </span>
            <span className="lg-ban-slot-info">
              <span className="lg-ban-slot-name">{champ ? champ.name : 'Sin baneo'}</span>
              <span className="lg-ban-slot-sub">
                {champ ? 'Toca para quitar' : 'Toca un campeón abajo'}
              </span>
            </span>
            {champ && (
              <span className="material-symbols-rounded lg-ban-slot-remove" aria-hidden="true">
                close
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

export function BansView({
  champions,
  loading,
  error,
  onReload,
  bans,
  activeSide,
  onSelectSide,
  onToggleBan,
  onRemoveBan,
  onClearBans,
}) {
  const [query, setQuery] = useState('')
  const [role, setRole] = useState('all')

  const bannedMap = useMemo(() => {
    const map = new Map()
    bans.A.forEach((c) => map.set(c.id, 'A'))
    bans.B.forEach((c) => map.set(c.id, 'B'))
    return map
  }, [bans])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return champions.filter((c) => {
      if (role !== 'all' && !c.roles.includes(role)) return false
      if (!q) return true
      return c.name.toLowerCase().includes(q) || c.alias.toLowerCase().includes(q)
    })
  }, [champions, query, role])

  const totalBans = bans.A.length + bans.B.length

  return (
    <section className="lg-panel lg-bans-panel">
      <div className="lg-panel-head">
        <div className="lg-panel-title-wrap">
          <span className="material-symbols-rounded lg-panel-icon" aria-hidden="true">block</span>
          <h2>Baneo de personajes</h2>
        </div>

        <div className="lg-bans-head-actions">
          <span className="lg-meta-inline lg-num">
            {totalBans}/{MAX_BANS_PER_TEAM * 2}
          </span>
          <button
            type="button"
            onClick={onClearBans}
            disabled={totalBans === 0}
            className="lg-btn lg-btn-glass lg-btn-sm"
            title="Finalizar fase de baneos y limpiar todos los espacios"
          >
            <span className="material-symbols-rounded">cleaning_services</span>
            <span>Finalizar y limpiar</span>
          </button>
        </div>
      </div>

      <p className="lg-subtitle">
        Cada equipo banea 1 campeón (1 por lado). Se limpian automáticamente al registrar al ganador del partido o al pulsar Finalizar y limpiar.
      </p>

      <div className="lg-bans-board">
        <BanTeamColumn
          side="A"
          label="Equipo A"
          list={bans.A}
          isActive={activeSide === 'A'}
          onSelectSide={onSelectSide}
          onRemoveBan={onRemoveBan}
        />
        <BanTeamColumn
          side="B"
          label="Equipo B"
          list={bans.B}
          isActive={activeSide === 'B'}
          onSelectSide={onSelectSide}
          onRemoveBan={onRemoveBan}
        />
      </div>

      <div className="lg-bans-toolbar">
        <div className="lg-field lg-search-field lg-bans-search">
          <span className="material-symbols-rounded" aria-hidden="true">search</span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar campeón..."
            aria-label="Buscar campeón"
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

        <div className="lg-role-tabs" role="tablist" aria-label="Filtrar por rol">
          {ROLE_OPTIONS.map((r) => (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={role === r.id}
              onClick={() => setRole(r.id)}
              className={`lg-role-btn ${role === r.id ? 'is-active' : ''}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="lg-bans-state">
          <span className="material-symbols-rounded" aria-hidden="true">progress_activity</span>
          <span>Cargando campeones desde CommunityDragon...</span>
        </div>
      ) : error ? (
        <div className="lg-bans-state">
          <span>{error}</span>
          <button type="button" onClick={onReload} className="lg-btn lg-btn-glass lg-btn-sm">
            <span className="material-symbols-rounded">refresh</span>
            <span>Reintentar</span>
          </button>
        </div>
      ) : (
        <div className="lg-bans-scroll">
          {filtered.length === 0 ? (
            <p className="lg-empty-note">No hay campeones que coincidan con "{query.trim()}".</p>
          ) : (
            <div className="lg-champ-grid">
              {filtered.map((c) => {
                const bannedSide = bannedMap.get(c.id)
                const bothFull = bans.A.length >= MAX_BANS_PER_TEAM && bans.B.length >= MAX_BANS_PER_TEAM
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onToggleBan(c)}
                    disabled={!bannedSide && bothFull}
                    className={`lg-champ-card ${bannedSide ? 'is-banned' : ''}`}
                    title={
                      bannedSide
                        ? `Quitar baneo a ${c.name} (Equipo ${bannedSide})`
                        : bothFull
                          ? 'Todos los espacios de baneo están llenos'
                          : `Banear a ${c.name} para Equipo ${activeSide}`
                    }
                  >
                    <span className="lg-champ-portrait">
                      <ChampPortrait src={c.iconUrl} name={c.name} />
                      {bannedSide && (
                        <span className={`lg-champ-ban-tag is-${bannedSide.toLowerCase()}`}>
                          Ban {bannedSide}
                        </span>
                      )}
                    </span>
                    <span className="lg-champ-name">{c.name}</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
