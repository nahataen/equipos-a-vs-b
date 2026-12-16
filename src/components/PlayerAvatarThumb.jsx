import { useState } from 'react'

export function PlayerAvatarThumb({ player, size = 'md' }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const avatar = player?.avatar ?? ''
  const hasPhoto = Boolean(avatar) && failedSrc !== avatar

  return (
    <span className={`lg-thumb lg-thumb-${size}`}>
      {hasPhoto ? (
        <img
          src={avatar}
          alt={player?.name ?? 'Jugador'}
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(avatar)}
        />
      ) : (
        <span className="lg-thumb-placeholder" aria-hidden="true">
          <span className="material-symbols-rounded">person</span>
        </span>
      )}
    </span>
  )
}
