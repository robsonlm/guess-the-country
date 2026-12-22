import {
  Globe2,
  Flame,
  Volume2,
  VolumeX,
  Trophy,
  Settings as SettingsIcon,
  User,
  ShieldCheck,
  Home,
  RotateCcw,
  Clock,
  LogIn,
  LogOut,
} from 'lucide-react';
import { UserSettings } from '../types/game';
import { formatTimeElapsed } from '../services/leaderboard';

interface HeaderProps {
  currentStreak: number;
  level?: number;
  optionCount?: number;
  settings: UserSettings;
  playerName?: string;
  userPhotoUrl?: string | null;
  gameElapsedSeconds?: number;
  isAdmin?: boolean;
  isLoggedIn?: boolean;
  onOpenProfile?: () => void;
  onOpenAuth?: () => void;
  onSignOut?: () => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onNewGame?: () => void;
  onOpenLeaderboard?: () => void;
  onNavigateHome?: () => void;
  isInGame?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentStreak,
  settings,
  playerName,
  userPhotoUrl,
  gameElapsedSeconds,
  isAdmin = false,
  isLoggedIn = false,
  onOpenProfile,
  onOpenAuth,
  onSignOut,
  onToggleSound,
  onOpenSettings,
  onNewGame,
  onOpenLeaderboard,
  onNavigateHome,
  isInGame = false,
}) => {
  return (
    <header className="app-header">
      <div
        className={`brand-section ${onNavigateHome ? 'clickable' : ''}`}
        onClick={onNavigateHome}
        role={onNavigateHome ? 'button' : undefined}
        tabIndex={onNavigateHome ? 0 : undefined}
        onKeyDown={(e) => {
          if (onNavigateHome && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onNavigateHome();
          }
        }}
        title={onNavigateHome ? 'Return to Main Menu' : undefined}
      >
        <div className="brand-icon" aria-hidden="true">
          <Globe2 size={18} strokeWidth={2.2} />
        </div>
        <div className="brand-title-group">
          <h1 className="brand-title">
            <span className="brand-title-full">
              {settings.edition === 'us-states'
                ? 'Guess the US State'
                : settings.edition === 'br-states'
                ? 'Guess the Brazilian State'
                : 'Guess the Country'}
            </span>
            <span className="brand-title-compact">
              {settings.edition === 'us-states'
                ? 'US States'
                : settings.edition === 'br-states'
                ? 'BR States'
                : 'Atlas Trivia'}
            </span>
          </h1>
          {settings.edition === 'us-states' && (
            <span className="edition-tag edition-us" title="Active Edition: US State Flags">
              US
            </span>
          )}
          {settings.edition === 'br-states' && (
            <span className="edition-tag edition-br" title="Active Edition: Brazilian State Flags">
              BR
            </span>
          )}
        </div>
      </div>

      <div className="header-actions">
        {isInGame && onNavigateHome && (
          <button
            type="button"
            className="icon-btn header-home-btn"
            onClick={onNavigateHome}
            title="Return to Main Menu"
            aria-label="Main Menu"
          >
            <Home size={16} />
          </button>
        )}

        {isLoggedIn ? (
          <div className="header-account-group">
            <button
              type="button"
              className={`header-player-btn ${isAdmin ? 'is-admin' : ''}`}
              onClick={onOpenProfile}
              title={`Explorer: ${playerName} (Click to manage expedition settings)`}
            >
              {userPhotoUrl ? (
                <img
                  src={userPhotoUrl}
                  alt={playerName || 'Explorer'}
                  referrerPolicy="no-referrer"
                  className="header-player-avatar"
                />
              ) : isAdmin ? (
                <ShieldCheck size={14} />
              ) : (
                <User size={14} />
              )}
              <span className="header-player-name">{playerName}</span>
            </button>
            {onSignOut && (
              <button
                type="button"
                className="icon-btn header-signout-btn"
                onClick={onSignOut}
                title="Sign out of your explorer account"
                aria-label="Sign out"
              >
                <LogOut size={14} />
              </button>
            )}
          </div>
        ) : isInGame && onOpenAuth ? (
          <button
            type="button"
            className="header-login-btn"
            onClick={onOpenAuth}
            title="Sign in or register to play"
          >
            <LogIn size={14} />
            <span>Sign in</span>
          </button>
        ) : null}

        {isInGame && typeof gameElapsedSeconds === 'number' && (
          <div
            className="header-timer-badge"
            title={`Elapsed match time: ${formatTimeElapsed(gameElapsedSeconds)} (Pauses when any menu or modal is open)`}
          >
            <Clock size={13} className="header-timer-icon" />
            <span className="header-timer-text">{formatTimeElapsed(gameElapsedSeconds)}</span>
          </div>
        )}

        {isInGame && onNewGame && (
          <button
            type="button"
            className="header-new-game-btn"
            onClick={onNewGame}
            title="Start a new game (choose mode, continent, timer)"
          >
            <RotateCcw size={13} />
            <span className="header-mode-full-text">New Game</span>
            <span className="header-mode-compact-text">New</span>
          </button>
        )}

        {currentStreak > 0 && (
          <div
            className={`streak-badge ${currentStreak >= 3 ? 'active' : ''}`}
            title={`Current streak: ${currentStreak} correct in a row`}
          >
            <Flame size={15} className="streak-flame" />
            <span>{currentStreak}</span>
          </div>
        )}

        {onOpenLeaderboard && (
          <button
            className="icon-btn icon-btn-brass"
            onClick={onOpenLeaderboard}
            title="Global Leaderboards & Hall of Fame"
            aria-label="Global Leaderboards"
            type="button"
          >
            <Trophy size={16} />
          </button>
        )}

        <button
          className="icon-btn"
          onClick={onToggleSound}
          title={settings.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          aria-label={settings.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          type="button"
        >
          {settings.soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>

        <button
          className="icon-btn"
          onClick={onOpenSettings}
          title="Game Settings"
          aria-label="Game Settings"
          id="settings-btn"
          type="button"
        >
          <SettingsIcon size={16} />
        </button>
      </div>
    </header>
  );
};
