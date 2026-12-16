import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { isSupabaseConfigured } from './lib/supabase.js'
import { useAdminAuth } from './hooks/useAdminAuth.js'
import { useRosterSync } from './hooks/useRosterSync.js'
import { usePlayerMedia } from './hooks/usePlayerMedia.js'
import { useMatchOutcomes } from './hooks/useMatchOutcomes.js'
import { TopBar } from './components/TopBar.jsx'
import { MobileSectionNav } from './components/MobileSectionNav.jsx'
import { PlayersManageCard } from './components/PlayersManageCard.jsx'
import { MatchSelectorCard } from './components/MatchSelectorCard.jsx'
import { RouletteCard } from './components/RouletteCard.jsx'
import { WinnerCard } from './components/WinnerCard.jsx'
import { RankingCard } from './components/RankingCard.jsx'
import { RulesView } from './components/RulesView.jsx'
import { LoginModal } from './components/LoginModal.jsx'
import { AvatarPreviewModal } from './components/AvatarPreviewModal.jsx'
import { DeletePlayerModal } from './components/DeletePlayerModal.jsx'
import { UndoWinModal } from './components/UndoWinModal.jsx'
import { SupabaseNotice } from './components/SupabaseNotice.jsx'
import { getGames, getPuntos, getWrOrNeg, isPlaced } from './utils/ranking.js'
import liquidBackdrop from './assets/images/liquid_glass_backdrop_1797401646056.jpg'
import './styles/layout.css'
import './styles/sections.css'
import './styles/buttons.css'
import './styles/roster.css'
import './styles/arena.css'
import './styles/ranking.css'
import './styles/ranking-tiers.css'
import './styles/modals.css'

const VALID_SECTIONS = new Set(['jugadores', 'ruleta', 'ranking', 'reglas'])

const getHashSection = () => {
  const hash = window.location.hash.replace('#', '')
  if (hash === 'partido') return 'jugadores'
  return VALID_SECTIONS.has(hash) ? hash : 'jugadores'
}

function App() {
  const [teamA, setTeamA] = useState([])
  const [teamB, setTeamB] = useState([])
  const [status, setStatus] = useState('')
  const [activeSection, setActiveSection] = useState(getHashSection)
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

  const selectSection = useCallback((section) => {
    if (!VALID_SECTIONS.has(section)) return
    setActiveSection(section)
    if (window.location.hash !== `#${section}`) {
      window.history.replaceState(null, '', `#${section}`)
    }
  }, [])

  useEffect(() => {
    const onHashChange = () => setActiveSection(getHashSection())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setPreview(null)
        auth.setShowLogin(false)
        roster.setDeleteTarget(null)
        outcomes.setUndoTarget(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [auth, roster, outcomes])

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
        activeSection={activeSection}
        onSelectSection={selectSection}
        isAdmin={auth.isAdmin}
        onOpenLogin={() => auth.setShowLogin(true)}
        onLogout={auth.logout}
      />

      <main className="lg-page">
        <MobileSectionNav activeSection={activeSection} onSelectSection={selectSection} />

        {status && (
          <div className="lg-alert" role="status">
            <span className="material-symbols-rounded" aria-hidden="true">info</span>
            <span>{status}</span>
          </div>
        )}

        {activeSection === 'jugadores' && (
          <div className="lg-section-wrap">
            <PlayersManageCard
              allPlayers={roster.allPlayers}
              isAdmin={auth.isAdmin}
              name={roster.name}
              setName={roster.setName}
              onAddPlayer={roster.addPlayer}
              onAvatarClick={onAvatarClick}
              onRequestDelete={roster.requestDeleteFromRanking}
            />
            {!isSupabaseConfigured && <SupabaseNotice />}
          </div>
        )}

        {activeSection === 'ruleta' && (
          <div className="lg-grid">
            <div className="lg-col lg-col-selector">
              <MatchSelectorCard
                allPlayers={roster.allPlayers}
                activeIds={roster.activeIds}
                activeCount={roster.activePlayers.length}
                mode={mode}
                isAdmin={auth.isAdmin}
                onJoinMatch={roster.joinMatch}
                onRemoveFromMatch={roster.removeFromMatch}
                onGoToAddPlayers={() => selectSection('jugadores')}
              />
            </div>

            <div className="lg-col lg-col-arena">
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

              <WinnerCard
                allPlayers={roster.allPlayers}
                teamA={teamA}
                teamB={teamB}
                lastWinner={outcomes.lastWinner}
                winHistory={outcomes.winHistory}
                isAdmin={auth.isAdmin}
                onRegisterWin={outcomes.registerWin}
                onRequestUndo={outcomes.requestUndoWin}
              />
            </div>
          </div>
        )}

        {activeSection === 'ranking' && (
          <div className="lg-section-wrap">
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
        )}

        {activeSection === 'reglas' && (
          <div className="lg-section-wrap">
            <RulesView />
          </div>
        )}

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

        <AvatarPreviewModal preview={preview} onClose={() => setPreview(null)} />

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
      </main>
    </>
  )
}

export default App
