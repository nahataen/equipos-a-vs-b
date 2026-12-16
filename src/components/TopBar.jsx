export function TopBar({ isAdmin, onOpenHelp, onOpenLogin, onLogout }) {
  return (
    <header className="lg-topbar">
      <a href="#partido" className="lg-brand">
        <span className="lg-brand-mark" aria-hidden="true">
          <span className="material-symbols-rounded">swords</span>
        </span>
        <span className="lg-brand-text">Equipos A vs B</span>
      </a>

      <nav className="lg-nav" aria-label="Secciones principales">
        <a href="#partido" className="lg-nav-link">Partido</a>
        <a href="#ruleta" className="lg-nav-link">Ruleta</a>
        <a href="#ranking" className="lg-nav-link">Ranking</a>
        <button type="button" onClick={onOpenHelp} className="lg-nav-link lg-nav-btn">
          Cómo funciona
        </button>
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
