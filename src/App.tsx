import { useState, useEffect, lazy, Suspense } from 'react';
import { AlertCircle, RefreshCw, Sparkles, Flame } from 'lucide-react';
import { useGameState } from './hooks/useGameState';
import { Header } from './components/Header';
import { MainPageView } from './components/MainPageView';
import { FlagCard } from './components/FlagCard';
import { ReverseFlagCard } from './components/ReverseFlagCard';
import { ChoiceButtons } from './components/ChoiceButtons';
import { LifelineBar } from './components/LifelineBar';
import { TimerBar } from './components/TimerBar';
import { ScoreBoard } from './components/ScoreBoard';
import { LastAnswerCard } from './components/LastAnswerCard';
import { MasteredFlagsTray } from './components/MasteredFlagsTray';
import { VictoryModal } from './components/VictoryModal';
import { GlobeVictoryModal } from './components/GlobeVictoryModal';
import { PauseModal } from './components/PauseModal';
import { StartGameModal } from './components/StartGameModal';
import { ConfirmNewGameModal } from './components/ConfirmNewGameModal';
import { AuthModal } from './components/AuthModal';
import { ExpeditionLoadingScreen } from './components/ExpeditionLoadingScreen';
import { startBackgroundPrewarm } from './services/resourcePreloader';
import { usePlayerAuth } from './hooks/usePlayerAuth';
import './styles/App.css';
import './styles/GlobeGame.css';
import './styles/AtlasTheme.css';

const GlobeGameView = lazy(() =>
  import('./components/GlobeGameView').then((m) => ({ default: m.GlobeGameView }))
);
const LeaderboardModal = lazy(() =>
  import('./components/LeaderboardModal').then((m) => ({ default: m.LeaderboardModal }))
);
const AchievementsModal = lazy(() =>
  import('./components/AchievementsModal').then((m) => ({ default: m.AchievementsModal }))
);
const SettingsModal = lazy(() =>
  import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);
const DailyChallengeModal = lazy(() =>
  import('./components/DailyChallengeModal').then((m) => ({ default: m.DailyChallengeModal }))
);

export function App() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false);
  const [isGlobeExploreOpen, setIsGlobeExploreOpen] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isConfirmNewGameOpen, setIsConfirmNewGameOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isDailyChallengeOpen, setIsDailyChallengeOpen] = useState(false);
  const [authPromptMessage, setAuthPromptMessage] = useState<string | undefined>(undefined);
  const [recentLeaderboardEntryId, setRecentLeaderboardEntryId] = useState<string | null>(null);
  const [isCardsVictoryDismissed, setIsCardsVictoryDismissed] = useState(false);
  const {
    isLoggedIn,
    playerName: authPlayerName,
    userPhotoUrl,
    isAdmin,
    ready: authReady,
    logout,
  } = usePlayerAuth();

  const isAnyModalOpen =
    isSettingsOpen ||
    isAchievementsOpen ||
    isGlobeExploreOpen ||
    isLeaderboardOpen ||
    isConfirmNewGameOpen ||
    isAuthModalOpen;

  const {
    settings,
    score,
    countries,
    currentRound,
    lastAnswer,
    solvedAlphas,
    solvedCountriesList,
    globeMistakes,
    achievements,
    achievementNotice,
    isGameComplete,
    isPaused,
    isLoading,
    isPreloading,
    isGlobeSceneReady,
    setIsGlobeSceneReady,
    preloadProgress,
    preloadStage,
    isResolving,
    selectedOptionIndex,
    error,
    levelUpNotice,
    lifelineState,
    timeLeft,
    gameElapsedSeconds,
    maxTime,
    localInfo,
    isGameStarted,
    isStartModalOpen,
    currentPlayerName,
    startGame,
    navigateToHome,
    openStartModal,
    closeStartModal,
    handleChoice,
    handleFinalThreeSubmit,
    updateSettings,
    resetScore,
    resumeGame,
    reSyncData,
    initCountries,
    onUseCapital,
    onUseFiftyFifty,
  } = useGameState(isAnyModalOpen, isAdmin);

  const handleToggleSound = () => {
    updateSettings({ soundEnabled: !settings.soundEnabled });
  };

  const handleNewGameClick = () => {
    // Only prompt confirmation if an active game is currently in progress.
    // When the game has already completed (e.g. exploring the globe after victory or on victory screen),
    // there is no active run to interrupt or lose progress on.
    if (isGameStarted && !isGameComplete && (score.currentStreak > 0 || solvedAlphas.length > 0 || score.total > 0)) {
      setIsConfirmNewGameOpen(true);
    } else {
      openStartModal();
    }
  };

  const handleConfirmNewGame = () => {
    setIsConfirmNewGameOpen(false);
    setIsGlobeExploreOpen(false);
    setIsCardsVictoryDismissed(false);
    openStartModal();
  };

  // Start background cache pre-warming for instant game launches
  useEffect(() => {
    startBackgroundPrewarm();
  }, []);

  // Guest play is enabled — auth is optional (used for global leaderboard & sync)
  void authReady;

  const handleOpenLeaderboard = (entryId?: string) => {
    setRecentLeaderboardEntryId(entryId || null);
    setIsLeaderboardOpen(true);
  };

  const unlockedCount = achievements.filter((a) => a.unlockedAt !== null).length;

  return (
    <div className={`app-container ${settings.gameMode === 'globe' && isGameStarted ? 'globe-mode-active' : ''} ${!isGameStarted ? 'main-page-active' : ''}`}>
      <Header
        currentStreak={score.currentStreak}
        level={currentRound?.level ?? 1}
        optionCount={currentRound?.optionCount ?? 2}
        settings={settings}
        playerName={isLoggedIn ? authPlayerName : undefined}
        userPhotoUrl={isLoggedIn ? userPhotoUrl : null}
        gameElapsedSeconds={gameElapsedSeconds}
        isAdmin={isAdmin}
        isLoggedIn={isLoggedIn}
        onOpenProfile={openStartModal}
        onOpenAuth={() => {
          setAuthPromptMessage('Sign in to record your scores and explore the globe!');
          setIsAuthModalOpen(true);
        }}
        onSignOut={logout}
        onToggleSound={handleToggleSound}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onNewGame={handleNewGameClick}
        onOpenLeaderboard={() => handleOpenLeaderboard()}
        onNavigateHome={navigateToHome}
        isInGame={isGameStarted}
      />

      {/* Achievement Unlocked Toast Notification */}
      {achievementNotice && (
        <div className="achievement-toast fade-in" style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem' }}>
            <span style={{ fontSize: '1.25rem' }}>{achievementNotice.icon}</span>
            <span>
              Trophy Unlocked: <strong>{achievementNotice.title}</strong> — {achievementNotice.description}
            </span>
          </div>
        </div>
      )}

      {/* Level Up / Mode Switch Notification Banner */}
      {levelUpNotice && (
        <div className="level-up-toast fade-in" style={{ marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <Flame size={18} className="streak-flame" />
            <span>{levelUpNotice}</span>
          </div>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="error-banner fade-in" id="error">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => { initCountries(); }}
            title="Retry"
            style={{ width: 32, height: 32 }}
          >
            <RefreshCw size={14} />
          </button>
        </div>
      )}

      {/* Initial data loading state */}
      {isLoading && (
        <div className="state-container" id="loading">
          <div className="spinner" />
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', fontWeight: 500 }}>
            Loading flags & 3D Earth data…
          </p>
        </div>
      )}

      {/* Expedition Resource Calibration Loading Screen */}
      {isPreloading && (
        <ExpeditionLoadingScreen
          progress={preloadProgress}
          stageMessage={preloadStage}
          gameMode={settings.gameMode}
        />
      )}

      {/* 1. Main Page Landing View (when game has not yet started) */}
      {!isLoading && !isGameStarted && (
        <MainPageView
          settings={settings}
          score={score}
          achievements={achievements}
          totalCountriesCount={countries.length}
          playerName={isLoggedIn ? authPlayerName : currentPlayerName}
          isAdmin={isAdmin}
          isLoggedIn={isLoggedIn}
          onOpenAuth={() => {
            setAuthPromptMessage('Please log in or create an account to start playing!');
            setIsAuthModalOpen(true);
          }}
          onStartGame={(name, config) => {
            setIsGlobeExploreOpen(false);
            setIsCardsVictoryDismissed(false);
            resetScore();
            startGame(name || 'Guest Explorer', config);
          }}
          onOpenLeaderboard={() => handleOpenLeaderboard()}
          onOpenAchievements={() => setIsAchievementsOpen(true)}
          onOpenDailyChallenge={() => setIsDailyChallengeOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onEnableAdmin={() => {
            openStartModal();
          }}
        />
      )}

      {/* 2. Active gameplay workspace */}
      {!isLoading && isGameStarted && (
        (currentRound && !isGameComplete) ||
        (isGameComplete && settings.gameMode === 'globe')
      ) && (
        <main className="game-workspace">
          {/* Active Timer Bar in 10s Timed mode */}
          {settings.timerMode !== 'relaxed' && !isGameComplete && (
            <TimerBar timerMode={settings.timerMode} timeLeft={timeLeft} maxTime={maxTime} />
          )}

          {/* Render 3D Globe Mode OR Classic/Challenger Card Mode */}
          {settings.gameMode === 'globe' ? (
            <Suspense
              fallback={
                <div className="state-container">
                  <div className="spinner" />
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                    Loading 3D Earth…
                  </p>
                </div>
              }
            >
              <GlobeGameView
                edition={settings.edition}
                targetCountry={currentRound?.targetCountry ?? countries[0]}
                options={currentRound?.options ?? []}
                onSelect={handleChoice}
                selectedOptionIndex={selectedOptionIndex}
                isResolving={isResolving}
                conqueredAlphas={solvedAlphas}
                totalCountriesCount={currentRound?.totalCount ?? countries.length}
                mistakesCount={globeMistakes}
                streak={score.currentStreak}
                lifelineState={lifelineState}
                onUseCapital={onUseCapital}
                disabled={isPaused || !isGlobeSceneReady || (isGameComplete && !isGlobeExploreOpen)}
                isAdmin={isAdmin}
                isFinalThree={!isGameComplete && (currentRound?.isFinalThree ?? false)}
                finalThreeTargets={!isGameComplete ? currentRound?.finalThreeTargets : undefined}
                onFinalThreeSubmit={handleFinalThreeSubmit}
                isExploreMode={isGameComplete && isGlobeExploreOpen}
                onExitExplore={() => setIsGlobeExploreOpen(false)}
                onNewGame={handleNewGameClick}
                onReadyChange={setIsGlobeSceneReady}
                allCountries={countries}
              />
            </Suspense>
          ) : currentRound ? (
            <>
              {/* Question Display: Standard Flag Card OR Reverse Name Card */}
              {currentRound.questionType === 'name-to-flag' ? (
                <ReverseFlagCard targetCountry={currentRound.targetCountry} />
              ) : (
                <FlagCard targetCountry={currentRound.targetCountry} />
              )}

              {/* Lifelines Bar */}
              <LifelineBar
                lifelineState={lifelineState}
                disabled={isResolving || isPaused}
                questionType={currentRound.questionType}
                onUseCapital={onUseCapital}
                onUseFiftyFifty={onUseFiftyFifty}
              />

              {/* Choice Buttons */}
              <ChoiceButtons
                options={currentRound.options}
                onSelect={handleChoice}
                selectedOptionIndex={selectedOptionIndex}
                isResolving={isResolving || isPaused}
                gameMode={settings.gameMode}
                questionType={currentRound.questionType}
                hiddenOptionIndices={lifelineState.hiddenOptionIndices}
              />

              {/* Last Answer Review */}
              <LastAnswerCard lastAnswer={lastAnswer} />

              {/* Score Board */}
              <ScoreBoard score={score} />
            </>
          ) : null}

          {/* Mastered Flags Tray with Continent Tabs & Trophy Shelf (Cards mode only) */}
          {settings.gameMode !== 'globe' && (
            <MasteredFlagsTray
              edition={settings.edition}
              solvedCountries={solvedCountriesList}
              allCountries={countries}
              onOpenAchievements={() => setIsAchievementsOpen(true)}
              unlockedAchievementsCount={unlockedCount}
              totalAchievementsCount={achievements.length}
            />
          )}

          {settings.gameMode !== 'globe' && currentRound && (
            <footer
              className="game-pro-tip-footer"
              style={{
                marginTop: '0.15rem',
                color: 'var(--text-dim)',
                fontSize: '0.72rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem',
                flexShrink: 0,
              }}
            >
              <Sparkles size={11} style={{ color: 'var(--primary-light)' }} />
              <span>
                Pro tip: Press [1] through [{currentRound.options.length}] on keyboard to guess rapidly
              </span>
            </footer>
          )}
        </main>
      )}

      {/* 3-Consecutive-Timeout Pause Modal */}
      <PauseModal isOpen={isPaused} onResume={resumeGame} />

      {/* Victory Modal when all flags are conquered (Globe Mode) */}
      {isGameComplete && settings.gameMode === 'globe' && (
        <GlobeVictoryModal
          isOpen={!isGlobeExploreOpen}
          edition={settings.edition}
          conqueredCount={solvedAlphas.length}
          totalCountries={countries.length}
          mistakesCount={globeMistakes}
          timeElapsedSeconds={gameElapsedSeconds}
          bestStreak={score.bestStreak}
          continentFilter={settings.continentFilter}
          usRegionFilter={settings.usRegionFilter}
          brRegionFilter={settings.brRegionFilter}
          timerMode={settings.timerMode}
          playerName={isLoggedIn ? authPlayerName : currentPlayerName}
          onPlayAgain={() => {
            setIsGlobeExploreOpen(false);
            resetScore();
          }}
          onExplore={() => setIsGlobeExploreOpen(true)}
          onOpenLeaderboard={handleOpenLeaderboard}
        />
      )}

      {/* Victory Modal when all flags are conquered (Cards Mode) */}
      {isGameComplete && settings.gameMode !== 'globe' && !isCardsVictoryDismissed && (
        <VictoryModal
          edition={settings.edition}
          score={score}
          totalCountries={countries.length}
          timeElapsedSeconds={gameElapsedSeconds}
          gameMode={settings.gameMode}
          continentFilter={settings.continentFilter}
          usRegionFilter={settings.usRegionFilter}
          brRegionFilter={settings.brRegionFilter}
          timerMode={settings.timerMode}
          playerName={isLoggedIn ? authPlayerName : currentPlayerName}
          onPlayAgain={() => {
            setIsCardsVictoryDismissed(false);
            resetScore();
          }}
          onClose={() => setIsCardsVictoryDismissed(true)}
          onOpenLeaderboard={handleOpenLeaderboard}
        />
      )}

      {/* Global Hall of Fame & Leaderboard Modal */}
      {isLeaderboardOpen && (
        <Suspense fallback={null}>
          <LeaderboardModal
            key={`leaderboard-${isLeaderboardOpen}-${settings.edition}-${settings.gameMode}-${settings.continentFilter}-${settings.usRegionFilter}-${settings.brRegionFilter}-${settings.timerMode}`}
            isOpen={isLeaderboardOpen}
            onClose={() => setIsLeaderboardOpen(false)}
            recentSubmittedEntryId={recentLeaderboardEntryId}
            defaultEdition={settings.edition}
            defaultGameMode={settings.gameMode}
            defaultContinent={settings.continentFilter}
            defaultUsRegion={settings.usRegionFilter}
            defaultBrRegion={settings.brRegionFilter}
            defaultTimerMode={settings.timerMode}
            isAdmin={isAdmin}
          />
        </Suspense>
      )}

      {/* Trophy Shelf & Achievements Modal */}
      {isAchievementsOpen && (
        <Suspense fallback={null}>
          <AchievementsModal
            isOpen={isAchievementsOpen}
            onClose={() => setIsAchievementsOpen(false)}
            achievements={achievements}
          />
        </Suspense>
      )}

      {/* Settings Modal */}
      {isSettingsOpen && (
        <Suspense fallback={null}>
          <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            settings={settings}
            localInfo={localInfo}
            onSaveSettings={updateSettings}
            onResetScore={resetScore}
            onReSyncData={reSyncData}
          />
        </Suspense>
      )}

      {/* Daily Atlas Challenge Modal */}
      {isDailyChallengeOpen && (
        <Suspense fallback={null}>
          <DailyChallengeModal
            isOpen={isDailyChallengeOpen}
            onClose={() => setIsDailyChallengeOpen(false)}
            countries={countries}
          />
        </Suspense>
      )}

      {/* Confirm Stop Current Game Modal */}
      <ConfirmNewGameModal
        isOpen={isConfirmNewGameOpen}
        onConfirm={handleConfirmNewGame}
        onCancel={() => setIsConfirmNewGameOpen(false)}
        streak={score.currentStreak}
        solvedCount={solvedAlphas.length}
      />

      {/* Explorer Call Sign & Game Start Modal (prompts player name when game starts) */}
      <StartGameModal
        isOpen={isStartModalOpen}
        initialPlayerName={isLoggedIn ? authPlayerName : currentPlayerName}
        isAdmin={isAdmin}
        isLoggedIn={isLoggedIn}
        onOpenAuth={() => {
          setAuthPromptMessage('Please log in or create an account to start playing!');
          setIsAuthModalOpen(true);
        }}
        gameMode={settings.gameMode}
        continentFilter={settings.continentFilter}
        timerMode={settings.timerMode}
        edition={settings.edition}
        usRegionFilter={settings.usRegionFilter}
        brRegionFilter={settings.brRegionFilter}
        onStart={(name, config) => {
          setIsGlobeExploreOpen(false);
          setIsCardsVictoryDismissed(false);
          resetScore();
          startGame(name || 'Guest Explorer', config);
        }}
        onEnableAdmin={() => {
          openStartModal();
        }}
        onClose={closeStartModal}
        allowClose={true}
      />

      {/* Player Authentication & Registration Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        promptMessage={authPromptMessage}
      />
    </div>
  );
}

export default App;
