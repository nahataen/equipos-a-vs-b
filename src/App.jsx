import { useEffect, useMemo, useRef, useState } from 'react'
import { isSupabaseConfigured } from './lib/supabase.js'
import { useAdminAuth } from './hooks/useAdminAuth.js'
import { useRosterSync } from './hooks/useRosterSync.js'
import { usePlayerMedia } from './hooks/usePlayerMedia.js'
import { useMatchOutcomes } from './hooks/useMatchOutcomes.js'
import { TopBar } from './components/TopBar.jsx'
import { MatchRosterCard } from './components/MatchRosterCard.jsx'
import { RouletteCard } from './components/RouletteCard.jsx'
import { WinnerCard } from './components/WinnerCard.jsx'
import { RankingCard } from './components/RankingCard.jsx'
import { LoginModal } from './components/LoginModal.jsx'
import { HelpModal } from './components/HelpModal.jsx'
import { AvatarPreviewModal } from './components/AvatarPreviewModal.jsx'
import { DeletePlayerModal } from './components/DeletePlayerModal.jsx'
import { SupabaseNotice } from './components/SupabaseNotice.jsx'
import { getGames, getPuntos, getWrOrNeg, isPlaced } from './utils/ranking.js'
import liquidBackdrop from './assets/images/liquid_glass_backdrop_1797401646056.jpg'
import './styles/layout.css'
import './styles/buttons.css'
import './styles/arena.css'
import './styles/ranking.css'
import './styles/ranking-tiers.css'
import './styles/modals.css'

function App() {
  const [teamA, setTeamA] = useState([])
  const [teamB, setTeamB] = useState([])
  const [status, setStatus] = useState('')
  const [showHelp, setShowHelp] = useState(false)
  const [avatarFor, setAvatarFor] = useState(null)
  const [preview, setPreview] = useState(null)
  const fileRef = useRef(null)

  const auth = useAdminAuth(setStatus)
  const roster = useRosterSync({
    requireAdmin: auth.requireAdmin,
    setStatus,
    setTeamA,
    setTeamB,
  })
  const media = usePlayerMedia({
    requireAdmin: auth.requireAdmin,
    setStatus,
    setAllPlayers: roster.setAllPlayers,
    setTeamA,
    setTeamB,
  })
  const outcomes = useMatchOutcomes({
    allPlayers: roster.allPlayers,
    setAllPlayers: roster.setAllPlayers,
    activePlayers: roster.activePlayers,
    teamA,
    setTeamA,
    teamB,
    setTeamB,
    requireAdmin: auth.requireAdmin,
    setStatus,
  })

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setPreview(null)
        auth.setShowLogin(false)
        setShowHelp(false)
        roster.setDeleteTarget(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [auth, roster])

  const onAvatarClick = (p) => {
    if (auth.isAdmin) {
      setAvatarFor(p.id)
      fileRef.current?.click()
      return
    }
    if (p.avatar) setPreview({ src: p.avatar, name: p.name })
  }

  const onAvatarFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !avatarFor) return
    await media.uploadAvatar(file, avatarFor)
    setAvatarFor(null)
  }

  const ranking = useMemo(
    () =>
      roster.allPlayers
        .filter(isPlaced)
        .sort(
          (a, b) =>
            getPuntos(b) - getPuntos(a) ||
            getWrOrNeg(b) - getWrOrNeg(a) ||
            getGames(b) - getGames(a)
        ),
    [roster.allPlayers]
  )

  const placement = useMemo(
    () =>
      roster.allPlayers
        .filter((p) => !isPlaced(p))
        .sort((a, b) => getGames(b) - getGames(a) || getPuntos(b) - getPuntos(a)),
    [roster.allPlayers]
  )

  const mode =
    roster.activePlayers.length === 0
      ? '—'
      : `${Math.ceil(roster.activePlayers.length / 2)}v${Math.floor(roster.activePlayers.length / 2)}`

  return (
    <>
      <div className="lg-backdrop" aria-hidden="true">
        <img
          src={liquidBackdrop}
          alt=""
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.style.display = 'none'
          }}
        />
        <div className="lg-backdrop-scrim" />
      </div>

      <TopBar
        isAdmin={auth.isAdmin}
        onOpenHelp={() => setShowHelp(true)}
        onOpenLogin={() => auth.setShowLogin(true)}
        onLogout={auth.logout}
      />

      <main className="lg-page">
        {status && (
          <div className="lg-alert" role="status">
            <span className="material-symbols-rounded" aria-hidden="true">info</span>
            <span>{status}</span>
          </div>
        )}

        {!isSupabaseConfigured && <SupabaseNotice />}

        <div className="lg-grid">
          <div className="lg-col">
            <MatchRosterCard
              activePlayers={roster.activePlayers}
              inactivePlayers={roster.inactivePlayers}
              mode={mode}
              isAdmin={auth.isAdmin}
              name={roster.name}
              setName={roster.setName}
              onAddPlayer={roster.addPlayer}
              onRemoveFromMatch={roster.removeFromMatch}
              onJoinMatch={roster.joinMatch}
            />

            <RouletteCard
              activeCount={roster.activePlayers.length}
              teamA={teamA}
              teamB={teamB}
              spinning={outcomes.spinning}
              isAdmin={auth.isAdmin}
              onClearTeams={outcomes.clearTeams}
              onAssignRandom={outcomes.assignRandom}
              onAssignBalanced={outcomes.assignBalanced}
            />
          </div>

          <div className="lg-col">
            <WinnerCard
              teamA={teamA}
              teamB={teamB}
              lastWinner={outcomes.lastWinner}
              winHistory={outcomes.winHistory}
              isAdmin={auth.isAdmin}
              onRegisterWin={outcomes.registerWin}
              onUndoWin={outcomes.undoWin}
            />

            <RankingCard
              ranking={ranking}
              placement={placement}
              activeIds={roster.activeIds}
              isAdmin={auth.isAdmin}
              onRefresh={() => roster.fetchFreshPlayers().catch((err) => setStatus(err.message))}
              onAvatarClick={onAvatarClick}
              onBumpPenta={media.bumpPenta}
              onRequestDelete={roster.requestDeleteFromRanking}
            />
          </div>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={onAvatarFile}
        />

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

        {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}

        <AvatarPreviewModal preview={preview} onClose={() => setPreview(null)} />

        <DeletePlayerModal
          key={roster.deleteTarget?.id ?? 'none'}
          target={roster.deleteTarget}
          onConfirm={roster.confirmDeleteFromRanking}
          onCancel={() => roster.setDeleteTarget(null)}
        />
      </main>
    </>
  )
}

export default App
