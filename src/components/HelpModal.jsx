export function HelpModal({ onClose }) {
  return (
    <div className="lg-modal-backdrop" onClick={onClose}>
      <div
        className="lg-modal lg-modal-wide"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Cómo funciona el ranking"
      >
        <div className="lg-modal-head">
          <div className="lg-panel-title-wrap">
            <span className="material-symbols-rounded lg-panel-icon" aria-hidden="true">emoji_events</span>
            <h2>Cómo funciona el ranking</h2>
          </div>
          <button type="button" onClick={onClose} className="lg-modal-close" aria-label="Cerrar">
            <span className="material-symbols-rounded">close</span>
          </button>
        </div>

        <div className="lg-help-body">
          <h3>Tu puntaje base</h3>
          <p>Todos empiezan con <strong>400 puntos (Bronce IV - 0 LP)</strong>. Ganar suma puntos y perder los descuenta.</p>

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
            Con <strong>3 victorias seguidas</strong> obtienes bonus (+35) y perder cuesta menos (−12).
            Al caer en <strong>5 derrotas seguidas</strong> el castigo sube a −20 hasta lograr una victoria.
          </p>

          <h3>Rangos y divisiones</h3>
          <p>Cada división equivale a <strong>100 LP</strong> y cada tier tiene 4 divisiones (IV a I).</p>
          <table className="lg-table">
            <thead>
              <tr><th>Tier</th><th>Puntos</th><th>Divisiones</th></tr>
            </thead>
            <tbody>
              <tr><td>Hierro</td><td className="lg-num">0 – 399</td><td>IV, III, II, I</td></tr>
              <tr><td>Bronce</td><td className="lg-num">400 – 799</td><td>IV, III, II, I</td></tr>
              <tr><td>Plata</td><td className="lg-num">800 – 1199</td><td>IV, III, II, I</td></tr>
              <tr><td>Oro</td><td className="lg-num">1200 – 1599</td><td>IV, III, II, I</td></tr>
              <tr><td>Platino</td><td className="lg-num">1600 – 1999</td><td>IV, III, II, I</td></tr>
              <tr><td>Esmeralda</td><td className="lg-num">2000 – 2399</td><td>IV, III, II, I</td></tr>
              <tr><td>Diamante</td><td className="lg-num">2400 – 2799</td><td>IV, III, II, I</td></tr>
              <tr><td>Maestro</td><td className="lg-num">2800+</td><td>Sin divisiones</td></tr>
            </tbody>
          </table>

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

          <h3>Colocación y sorteo</h3>
          <p>
            Con menos de <strong>5 partidas</strong> apareces en la sección de colocación.
            Usa <strong>Equipos random</strong> para sortear al azar o <strong>Balancear por nivel</strong> para igualar el MMR promedio.
          </p>
        </div>

        <div className="lg-modal-footer">
          <button type="button" onClick={onClose} className="lg-btn lg-btn-glass lg-btn-full">
            <span className="material-symbols-rounded">close</span>
            <span>Cerrar</span>
          </button>
        </div>
      </div>
    </div>
  )
}
