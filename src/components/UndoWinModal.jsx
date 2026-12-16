export function UndoWinModal({ entry, onConfirm, onCancel }) {
  if (!entry) return null

  return (
    <div className="lg-modal-backdrop" onClick={onCancel}>
      <div
        className="lg-modal lg-modal-sm"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Confirmar deshacer resultado"
      >
        <button type="button" onClick={onCancel} className="lg-modal-close" aria-label="Cerrar">
          <span className="material-symbols-rounded">close</span>
        </button>

        <div className="lg-modal-badge is-danger" aria-hidden="true">
          <span className="material-symbols-rounded">undo</span>
        </div>

        <h2>¿Deshacer resultado?</h2>
        <p className="lg-subtitle">
          Se revertirán los puntos LP, rachas y victorias/derrotas de la partida ganada por el{' '}
          <strong>Equipo {entry.winner}</strong> ({entry.names.join(', ')}).
        </p>

        <div className="lg-action-pair">
          <button type="button" onClick={onCancel} className="lg-btn lg-btn-glass">
            <span>Cancelar</span>
          </button>
          <button type="button" onClick={onConfirm} className="lg-btn lg-btn-team-b">
            <span className="material-symbols-rounded">undo</span>
            <span>Confirmar</span>
          </button>
        </div>
      </div>
    </div>
  )
}
