import { useState } from 'react'

export function DeletePlayerModal({ target, onConfirm, onCancel }) {
  const [typed, setTyped] = useState('')
  if (!target) return null

  const hasHistory = target.wins + target.losses > 0
  const canConfirm = !hasHistory || typed.trim() === target.name

  const handleSubmit = (e) => {
    e.preventDefault()
    if (hasHistory && typed.trim() !== target.name) {
      onConfirm(typed)
      return
    }
    onConfirm(typed)
  }

  return (
    <div className="lg-modal-backdrop" onClick={onCancel}>
      <div
        className="lg-modal lg-modal-sm"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Borrar a ${target.name}`}
      >
        <button type="button" onClick={onCancel} className="lg-modal-close" aria-label="Cerrar">
          <span className="material-symbols-rounded">close</span>
        </button>

        <div className="lg-modal-badge is-danger" aria-hidden="true">
          <span className="material-symbols-rounded">warning</span>
        </div>

        <h2>Borrar jugador</h2>
        {hasHistory ? (
          <p className="lg-subtitle">
            <strong>{target.name}</strong> tiene historial ({target.wins}W-{target.losses}L) y esta acción no se puede deshacer.
            Escribe su nombre exacto para confirmar.
          </p>
        ) : (
          <p className="lg-subtitle">
            ¿Borrar a <strong>{target.name}</strong> del ranking? No tiene partidas registradas.
          </p>
        )}

        <form onSubmit={handleSubmit} className="lg-modal-form">
          {hasHistory && (
            <div className="lg-field">
              <span className="material-symbols-rounded" aria-hidden="true">badge</span>
              <input
                autoFocus
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder={`Escribe "${target.name}"`}
                aria-label="Confirmar nombre del jugador"
              />
            </div>
          )}
          <div className="lg-action-pair">
            <button type="button" onClick={onCancel} className="lg-btn lg-btn-glass">
              <span>Cancelar</span>
            </button>
            <button
              type="submit"
              className="lg-btn lg-btn-team-b"
              disabled={!canConfirm}
            >
              <span className="material-symbols-rounded">delete</span>
              <span>Borrar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
