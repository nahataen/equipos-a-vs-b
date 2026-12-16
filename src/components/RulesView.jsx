import { RankEmblem } from './RankEmblem.jsx'

const TIER_ROWS = [
  { name: 'Hierro', range: '0 – 399', divs: 'IV, III, II, I' },
  { name: 'Bronce', range: '400 – 799', divs: 'IV, III, II, I' },
  { name: 'Plata', range: '800 – 1199', divs: 'IV, III, II, I' },
  { name: 'Oro', range: '1200 – 1599', divs: 'IV, III, II, I' },
  { name: 'Platino', range: '1600 – 1999', divs: 'IV, III, II, I' },
  { name: 'Esmeralda', range: '2000 – 2399', divs: 'IV, III, II, I' },
  { name: 'Diamante', range: '2400 – 2799', divs: 'IV, III, II, I' },
  { name: 'Maestro', range: '2800+', divs: 'Sin divisiones' },
]

export function RulesView() {
  return (
    <section className="lg-panel">
      <div className="lg-panel-head">
        <div className="lg-panel-title-wrap">
          <span className="material-symbols-rounded lg-panel-icon" aria-hidden="true">emoji_events</span>
          <h2>Cómo funciona el ranking</h2>
        </div>
      </div>
      <p className="lg-subtitle">
        Reglas de puntuación LP, bonificaciones por racha, sistema de divisiones y asignación de equipos.
      </p>

      <div className="lg-rules-grid">
        <div className="lg-rules-block">
          <h3>Tu puntaje base</h3>
          <p>
            Todos los jugadores inician con <strong>400 puntos (Bronce IV · 0 LP)</strong>. Cada victoria suma puntos
            y cada derrota los descuenta según tu racha actual.
          </p>

          <h3>Puntos por partida</h3>
          <table className="lg-table">
            <thead>
              <tr><th>Situación</th><th>Ganar</th><th>Perder</th></tr>
            </thead>
            <tbody>
              <tr><td>Normal (o tras romper racha)</td><td className="is-w lg-num">+30</td><td className="is-l lg-num">−15</td></tr>
              <tr><td>Racha de 3+ victorias seguidas</td><td className="is-w lg-num">+35</td><td className="lg-num">−12 (rompe racha)</td></tr>
              <tr><td>Racha de 5+ derrotas seguidas</td><td className="is-w lg-num">+30</td><td className="is-l lg-num">−20</td></tr>
            </tbody>
          </table>
          <p>
            Con <strong>3 victorias seguidas</strong> obtienes bonus (+35) y perder la siguiente solo cuesta −12.
            Al caer en <strong>5 derrotas seguidas</strong> el castigo sube a −20 hasta volver a ganar.
          </p>

          <h3>Colocación y sorteo</h3>
          <p>
            Con menos de <strong>5 partidas</strong> apareces en la sección de colocación.
            Usa <strong>Equipos random</strong> para sortear al azar o <strong>Balancear por nivel</strong> para igualar el MMR promedio.
          </p>
        </div>

        <div className="lg-rules-block">
          <h3>Rangos y divisiones</h3>
          <p>Cada división equivale a <strong>100 LP</strong> y cada tier tiene 4 divisiones (de IV a I).</p>
          <table className="lg-table">
            <thead>
              <tr><th>Tier</th><th>Puntos</th><th>Divisiones</th></tr>
            </thead>
            <tbody>
              {TIER_ROWS.map((t) => (
                <tr key={t.name}>
                  <td>
                    <span className="lg-tier-cell">
                      <RankEmblem tier={t.name} size={24} title={`Escudo ${t.name}`} />
                      <span>{t.name}</span>
                    </span>
                  </td>
                  <td className="lg-num">{t.range}</td>
                  <td>{t.divs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="lg-subsection">
        <h3>Equipos por partida (referencia)</h3>
        <div className="lg-table-scroll">
          <table className="lg-table">
            <thead>
              <tr><th>#</th><th>Ganadores (prom.)</th><th>Perdedores (prom.)</th><th>Cambio</th></tr>
            </thead>
            <tbody>
              <tr><td className="lg-num">P1</td><td>Nata, Roxas, DJ, Poppa, Hanubi (400)</td><td>Neid, Junko, Blubby, Hanz, Mika (400)</td><td className="lg-num">+30 / −15</td></tr>
              <tr><td className="lg-num">P2</td><td>DJ, Hanubi, Neid, Blubby, Poppa (412)</td><td>Nata, Junko, Hanz, Mika, Roxas (403)</td><td className="lg-num">+30 / −12/−15</td></tr>
              <tr><td className="lg-num">P3</td><td>Nata, Hanubi, Neid, Blubby, Junko (416)</td><td>Mika, Roxas, Hanz, DJ, Poppa (416)</td><td className="lg-num">+30/+35 / −12/−15</td></tr>
              <tr><td className="lg-num">P4</td><td>Hanubi, Blubby, DJ, Mika, Fairy (429)</td><td>Nata, Roxas, Hanz, Junko, Neid (410)</td><td className="lg-num">+30/+35 / −12/−15</td></tr>
              <tr><td className="lg-num">P5</td><td>Nata, Hanz, Junko, Neid, DJ (415)</td><td>Hanubi, Blubby, Mika, Fairy, Roxas (443)</td><td className="lg-num">+30 / −12/−15</td></tr>
              <tr><td className="lg-num">P6</td><td>Blubby, Mika, Junko, DJ, Hanz (427)</td><td>Nata, Roxas, Neid, Hanubi, Fairy (448)</td><td className="lg-num">+30/+35 / −12/−15/−20</td></tr>
              <tr><td className="lg-num">P7</td><td>Blubby, Junko, Roxas, Fairy, Neid (431)</td><td>Nata, Mika, DJ, Hanz, Hanubi (461)</td><td className="lg-num">+30/+35 / −12/−15</td></tr>
              <tr><td className="lg-num">P8</td><td>Junko, Roxas, Hanz, Mika, Hanubi (427)</td><td>Nata, DJ, Neid, Fairy, Blubby (482)</td><td className="lg-num">+30/+35 / −12/−15</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
