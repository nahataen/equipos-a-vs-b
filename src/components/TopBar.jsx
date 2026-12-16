const NAV_ITEMS = [
  { id: 'jugadores', label: 'Añadir jugadores' },
  { id: 'ruleta', label: 'Ruleta' },
  { id: 'baneos', label: 'Baneos' },
  { id: 'ranking', label: 'Ranking' },
  { id: 'reglas', label: 'Cómo funciona' },
]

export function TopBar({ activeSection, onSelectSection, isAdmin, onOpenLogin, onLogout }) {
  return (
    <header className="lg-topbar">
      <button
        type="button"
        onClick={() => onSelectSection('jugadores')}
        className="lg-brand lg-brand-btn"
      >
        <span className="lg-brand-mark" aria-hidden="true">
          <span className="material-symbols-rounded">swords</span>
        </span>
        <span className="lg-brand-text">Equipos A vs B</span>
      </button>

      <nav className="lg-nav" aria-label="Secciones principales">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectSection(item.id)}
            className={`lg-nav-link lg-nav-btn ${activeSection === item.id ? 'is-active' : ''}`}
            aria-current={activeSection === item.id ? 'page' : undefined}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="lg-topbar-action">
        {isAdmin ? (
          <button
            type="button"
            onClick={onLogout}
            className="lg-btn lg-btn-glass lg-btn-sm"
            title="Cerrar sesión admin"
          >
            <span className="material-symbols-rounded">lock_open</span>
            <span>Admin</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenLogin}
            className="lg-btn lg-btn-primary lg-btn-sm"
            title="Entrar como admin"
          >
            <span className="material-symbols-rounded">login</span>
            <span>Entrar</span>
          </button>
        )}
      </div>
    </header>
  )
}
