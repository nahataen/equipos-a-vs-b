export function AvatarPreviewModal({ preview, onClose }) {
  if (!preview) return null
  return (
    <div className="lg-modal-backdrop" onClick={onClose}>
      <div className="lg-modal lg-modal-sm lg-lightbox-card" onClick={(e) => e.stopPropagation()}>
        <img src={preview.src} alt={preview.name} referrerPolicy="no-referrer" />
        <p className="lg-lightbox-name">{preview.name}</p>
        <button type="button" onClick={onClose} className="lg-btn lg-btn-glass lg-btn-full">
          <span className="material-symbols-rounded">close</span>
          <span>Cerrar</span>
        </button>
      </div>
    </div>
  )
}
