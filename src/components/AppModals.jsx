import { LoginModal } from './LoginModal.jsx'
import { AvatarPreviewModal } from './AvatarPreviewModal.jsx'
import { DeletePlayerModal } from './DeletePlayerModal.jsx'
import { UndoWinModal } from './UndoWinModal.jsx'

export function AppModals({ auth, roster, outcomes, preview, onClosePreview }) {
  return (
    <>
      {auth.showLogin && !auth.isAdmin && (
        <LoginModal
          pw={auth.pw}
          setPw={auth.setPw}
          showPw={auth.showPw}
          setShowPw={auth.setShowPw}
          loginError={auth.loginError}
          setLoginError={auth.setLoginError}
          onSubmit={auth.login}
          onClose={auth.closeLogin}
        />
      )}

      <AvatarPreviewModal preview={preview} onClose={onClosePreview} />

      <DeletePlayerModal
        key={roster.deleteTarget?.id ?? 'none'}
        target={roster.deleteTarget}
        onConfirm={roster.confirmDeleteFromRanking}
        onCancel={() => roster.setDeleteTarget(null)}
      />

      <UndoWinModal
        entry={outcomes.undoTarget}
        onConfirm={outcomes.confirmUndoWin}
        onCancel={() => outcomes.setUndoTarget(null)}
      />
    </>
  )
}
