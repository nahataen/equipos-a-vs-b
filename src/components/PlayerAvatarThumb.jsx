import { useState } from 'react'

export function PlayerAvatarThumb({ player, size = 'md' }) {
  const [failed, setFailed] = useState(false)
  const hasPhoto = Boolean(player.avatar) && !failed

  return (
    <span className={`lg-thumb lg-thumb-${size}`}>
      {hasPhoto ? (
        <img
          src={player.avatar}
          alt={player.name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="lg-thumb-placeholder" aria-hidden="true">
          <span className="material-symbols-rounded">person</span>
        </span>
      )}
    </span>
  )
}
