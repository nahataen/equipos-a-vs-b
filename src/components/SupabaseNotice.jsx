import { SQL_PLAYERS } from '../utils/ranking.js'

export function SupabaseNotice() {
  return (
    <details className="lg-panel lg-sql-panel">
      <summary>
        <span className="material-symbols-rounded" aria-hidden="true">database</span>
        <span>Modo local activo · Conectar Supabase para ranking global (opcional)</span>
      </summary>
      <div className="lg-sql-body">
        <ol>
          <li>Crea un proyecto gratuito en supabase.com</li>
          <li>Ejecuta este esquema en SQL Editor:</li>
        </ol>
        <pre className="lg-mono">{SQL_PLAYERS}</pre>
        <p>Copia <code>.env.example</code> a <code>.env</code> con tu URL, anon key y contraseña de admin.</p>
      </div>
    </details>
  )
}
