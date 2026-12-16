const MOBILE_TABS = [
  { id: 'partido', label: 'Partido' },
  { id: 'ruleta', label: 'Ruleta' },
  { id: 'ranking', label: 'Ranking' },
  { id: 'reglas', label: 'Reglas' },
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
