const MOBILE_TABS = [
  { id: 'jugadores', label: 'Añadir jugadores' },
  { id: 'ruleta', label: 'Ruleta' },
  { id: 'baneos', label: 'Baneos' },
  { id: 'ranking', label: 'Ranking' },
  { id: 'reglas', label: 'Cómo funciona' },
]

export function MobileSectionNav({ activeSection, onSelectSection }) {
  return (
    <nav className="lg-mobile-nav" aria-label="Navegación móvil">
      {MOBILE_TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onSelectSection(tab.id)}
          className={`lg-mobile-tab ${activeSection === tab.id ? 'is-active' : ''}`}
          aria-current={activeSection === tab.id ? 'page' : undefined}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  )
}
