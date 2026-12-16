export function LoginModal({
  pw,
  setPw,
  showPw,
  setShowPw,
  loginError,
  setLoginError,
  onSubmit,
  onClose,
}) {
  return (
    <div className="lg-modal-backdrop" onClick={onClose}>
      <div
        className={`lg-modal lg-modal-sm ${loginError ? 'is-shake' : ''}`}
        key={loginError ? 'err' : 'ok'}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Acceso admin"
      >
        <button type="button" onClick={onClose} className="lg-modal-close" aria-label="Cerrar">
          <span className="material-symbols-rounded">close</span>
        </button>

        <div className="lg-modal-badge" aria-hidden="true">
          <span className="material-symbols-rounded">admin_panel_settings</span>
        </div>

        <h2>Acceso admin</h2>
        <p className="lg-subtitle">
          Solo el admin puede crear jugadores y registrar resultados. Los visitantes tienen vista de solo lectura.
        </p>

        <form onSubmit={onSubmit} className="lg-modal-form">
          <div className={`lg-field lg-pw-field ${loginError ? 'is-error' : ''}`}>
            <span className="material-symbols-rounded" aria-hidden="true">password</span>
            <input
              autoFocus
              type={showPw ? 'text' : 'password'}
              value={pw}
              onChange={(e) => {
                setPw(e.target.value)
                setLoginError(false)
              }}
              placeholder="Contraseña de admin..."
              aria-label="Contraseña de admin"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="lg-pw-toggle"
              title={showPw ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              aria-label={showPw ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              <span className="material-symbols-rounded">{showPw ? 'visibility_off' : 'visibility'}</span>
            </button>
          </div>
          {loginError && <p className="lg-form-error">Contraseña incorrecta, intenta de nuevo.</p>}
          <button type="submit" className="lg-btn lg-btn-primary lg-btn-full">
            <span className="material-symbols-rounded">login</span>
            <span>Entrar como admin</span>
          </button>
        </form>
      </div>
    </div>
  )
}
