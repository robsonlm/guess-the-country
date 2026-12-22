import React, { useState, useEffect } from 'react';
import {
  Globe2,
  Trophy,
  Compass,
  Layers,
  Clock,
  Award,
  ShieldCheck,
  User,
  ArrowRight,
  LogIn,
  Lock,
  Flag,
  Type,
  Timer,
  Infinity as InfinityIcon,
  Lightbulb,
  Flame,
  MapPin,
} from 'lucide-react';
import {
  GameMode,
  ContinentFilter,
  TimerMode,
  UserSettings,
  GameScore,
  Achievement,
  GameEdition,
  USRegionFilter,
  BRRegionFilter,
} from '../types/game';
import { getFilteredLeaderboard, formatTimeElapsed } from '../services/leaderboard';
import { sanitizePlayerName } from '../utils/sanitize';
import { APP_VERSION } from '../utils/version';

interface MainPageViewProps {
  settings: UserSettings;
  score: GameScore;
  achievements: Achievement[];
  totalCountriesCount: number;
  playerName: string;
  isAdmin?: boolean;
  isLoggedIn?: boolean;
  onOpenAuth?: () => void;
  onStartGame: (
    name: string,
    config?: {
      edition?: GameEdition;
      mode?: GameMode;
      continent?: ContinentFilter;
      usRegion?: USRegionFilter;
      brRegion?: BRRegionFilter;
      timer?: TimerMode;
    }
  ) => void;
  onOpenLeaderboard: () => void;
  onOpenAchievements: () => void;
  onOpenDailyChallenge?: () => void;
  onOpenSettings?: () => void;
  onEnableAdmin: () => void;
}

const EDITION_OPTIONS: { id: GameEdition; label: string; code: string; desc: string }[] = [
  { id: 'world', label: 'World', code: 'INT', desc: '197 sovereign nations and official flags' },
  { id: 'us-states', label: 'US States', code: 'US', desc: 'All 50 US states and capitals' },
  { id: 'br-states', label: 'Brazil', code: 'BR', desc: 'All 26 Brazilian states + DF' },
];

const GAME_MODES: { id: GameMode; label: string; desc: string; Icon: React.FC<{ size?: number }> }[] = [
  { id: 'globe', label: '3D Globe', desc: 'Locate highlighted nations on an interactive Earth', Icon: Globe2 },
  { id: 'flag-to-name', label: 'Flag to name', desc: 'Match the displayed flag to the right country', Icon: Flag },
  { id: 'name-to-flag', label: 'Name to flag', desc: 'Pick the matching flag from a country name', Icon: Type },
];

const CONTINENT_OPTIONS: { id: ContinentFilter; label: string }[] = [
  { id: 'all', label: 'All world' },
  { id: 'Africa', label: 'Africa' },
  { id: 'Americas', label: 'Americas' },
  { id: 'Asia', label: 'Asia' },
  { id: 'Europe', label: 'Europe' },
  { id: 'Oceania', label: 'Oceania' },
];

const US_REGION_OPTIONS: { id: USRegionFilter; label: string }[] = [
  { id: 'all', label: 'All 50 states' },
  { id: 'Northeast', label: 'Northeast' },
  { id: 'Midwest', label: 'Midwest' },
  { id: 'South', label: 'South' },
  { id: 'West', label: 'West' },
];

const BR_REGION_OPTIONS: { id: BRRegionFilter; label: string }[] = [
  { id: 'all', label: 'All 27 states' },
  { id: 'Norte', label: 'Norte' },
  { id: 'Nordeste', label: 'Nordeste' },
  { id: 'Centro-Oeste', label: 'Centro-Oeste' },
  { id: 'Sudeste', label: 'Sudeste' },
  { id: 'Sul', label: 'Sul' },
];

const TIMER_OPTIONS: { id: TimerMode; label: string; desc: string; Icon: React.FC<{ size?: number }> }[] = [
  { id: 'timed', label: '10s timed', desc: '10 seconds per round with speed scoring', Icon: Timer },
  { id: 'relaxed', label: 'Relaxed', desc: 'Untimed exploration at your own pace', Icon: InfinityIcon },
];

export const MainPageView: React.FC<MainPageViewProps> = ({
  settings,
  score,
  achievements,
  totalCountriesCount,
  playerName: initialPlayerName,
  isAdmin = false,
  isLoggedIn = false,
  onOpenAuth,
  onStartGame,
  onOpenLeaderboard,
  onOpenAchievements,
  onOpenDailyChallenge,
  onEnableAdmin,
}) => {
  const [name, setName] = useState(initialPlayerName);
  const [selectedEdition, setSelectedEdition] = useState<GameEdition>(settings.edition || 'world');
  const [selectedMode, setSelectedMode] = useState<GameMode>(settings.gameMode);
  const [selectedContinent, setSelectedContinent] = useState<ContinentFilter>(settings.continentFilter);
  const [selectedUsRegion, setSelectedUsRegion] = useState<USRegionFilter>(settings.usRegionFilter || 'all');
  const [selectedBrRegion, setSelectedBrRegion] = useState<BRRegionFilter>(settings.brRegionFilter || 'all');
  const [selectedTimer, setSelectedTimer] = useState<TimerMode>(settings.timerMode);

  useEffect(() => {
    setName(initialPlayerName);
  }, [initialPlayerName]);

  const handleLaunch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    onStartGame(sanitizePlayerName(name || initialPlayerName || 'Guest Explorer'), {
      edition: selectedEdition,
      mode: selectedMode,
      continent: selectedContinent,
      usRegion: selectedUsRegion,
      brRegion: selectedBrRegion,
      timer: selectedTimer,
    });
  };

  const topRecords = getFilteredLeaderboard(
    selectedMode,
    selectedContinent,
    selectedTimer,
    'least-mistakes'
  ).slice(0, 3);
  const unlockedAchievementsCount = achievements.filter((a) => a.unlockedAt !== null).length;

  return (
    <div className="main-page-container fade-in">
      {/* Split Hero + Expedition Launch Console */}
      <div className="atlas-hero-grid">
        <section className="main-hero-section">
          <div className="atlas-compass-mark" aria-hidden="true">
            <svg viewBox="0 0 120 120" className="atlas-compass-svg">
              <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
              <circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" strokeDasharray="3 5" />
              <line x1="60" y1="2" x2="60" y2="118" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" />
              <line x1="2" y1="60" x2="118" y2="60" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" />
              <polygon points="60,12 67,60 60,108 53,60" fill="currentColor" fillOpacity="0.22" />
              <polygon points="60,12 66,60 60,60" fill="var(--primary)" fillOpacity="0.88" />
              <circle cx="60" cy="60" r="4" fill="var(--primary-light)" />
            </svg>
          </div>

          <h1 className="main-hero-title">
            Conquer the world,
            <br />
            <span className="gradient-text">one flag at a time.</span>
          </h1>
          <p className="main-hero-subtitle">
            Pinpoint nations on an interactive 3D globe or race through rapid-fire flag plates across world, US, and Brazilian editions.
          </p>

          {/* Compact Atlas Stats */}
          <div className="atlas-stats-row">
            <div className="atlas-stat">
              <span className="atlas-stat-num">{totalCountriesCount || 240}+</span>
              <span className="atlas-stat-lbl">Territories</span>
            </div>
            <div className="atlas-stat-divider" aria-hidden="true" />
            <button type="button" className="atlas-stat atlas-stat-btn" onClick={onOpenAchievements}>
              <span className="atlas-stat-num">
                {unlockedAchievementsCount}/{achievements.length}
              </span>
              <span className="atlas-stat-lbl">Trophies</span>
            </button>
            <div className="atlas-stat-divider" aria-hidden="true" />
            <div className="atlas-stat">
              <span className="atlas-stat-num atlas-stat-streak">
                <Flame size={15} />
                {score.bestStreak}
              </span>
              <span className="atlas-stat-lbl">Best streak</span>
            </div>
          </div>

          {/* Feature Highlights */}
          <div className="atlas-feature-list">
            <div className="atlas-feature-item">
              <Globe2 size={16} className="atlas-feature-icon" />
              <span>Interactive 3D globe with real country borders</span>
            </div>
            <div className="atlas-feature-item">
              <Lightbulb size={16} className="atlas-feature-icon" />
              <span>Earn capital clues and 50/50 eliminations on streaks</span>
            </div>
            <div className="atlas-feature-item">
              <Trophy size={16} className="atlas-feature-icon" />
              <span>Live global leaderboards and 15+ achievements</span>
            </div>
          </div>

          {onOpenDailyChallenge && (
            <button
              type="button"
              className="main-mode-pill active"
              style={{ marginTop: '0.45rem', padding: '0.55rem 0.95rem' }}
              onClick={onOpenDailyChallenge}
            >
              <Clock size={14} />
              <span>Play today&apos;s Daily Atlas Challenge (10 flags)</span>
              <ArrowRight size={14} />
            </button>
          )}
        </section>

        {/* Expedition Setup Panel */}
        <section className="main-launch-card" aria-label="Expedition Setup">
          <div className="main-card-header">
            <div className="main-card-title-group">
              <div className="main-card-icon">
                <Compass size={18} />
              </div>
              <div>
                <h2 className="main-card-title">Expedition setup</h2>
                <p className="main-card-subtitle">Pick your edition, mode, and region</p>
              </div>
            </div>

            {isAdmin && (
              <div className="main-admin-badge">
                <ShieldCheck size={13} />
                <span>Admin</span>
              </div>
            )}
          </div>

          {!isLoggedIn && (
            <div className="main-auth-callout">
              <div className="main-auth-callout-text">
                <Lock size={15} />
                <span>Playing as guest — sign in anytime to post global leaderboard records.</span>
              </div>
              <button type="button" className="main-auth-callout-btn" onClick={onOpenAuth}>
                Sign in
              </button>
            </div>
          )}

          <form onSubmit={handleLaunch} className="main-setup-form">
            <div className="main-input-group">
              <label className="main-input-label" htmlFor="explorer-name-input">
                <User size={13} />
                <span>Explorer name</span>
              </label>
              <input
                id="explorer-name-input"
                type="text"
                className="main-text-input"
                placeholder="Enter explorer name"
                value={name}
                maxLength={24}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="main-config-row">
              <span className="main-config-label">
                <Globe2 size={13} />
                <span>Edition</span>
              </span>
              <div className="main-mode-pills">
                {EDITION_OPTIONS.map((ed) => (
                  <button
                    key={ed.id}
                    type="button"
                    className={`main-mode-pill ${selectedEdition === ed.id ? 'active' : ''}`}
                    onClick={() => setSelectedEdition(ed.id)}
                    title={ed.desc}
                  >
                    <span className="pill-code">{ed.code}</span>
                    <span className="main-pill-name">{ed.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="main-config-row">
              <span className="main-config-label">
                <Layers size={13} />
                <span>Mode</span>
              </span>
              <div className="main-mode-pills">
                {GAME_MODES.map(({ id, label, desc, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    className={`main-mode-pill ${selectedMode === id ? 'active' : ''}`}
                    onClick={() => setSelectedMode(id)}
                    title={desc}
                  >
                    <Icon size={14} />
                    <span className="main-pill-name">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="main-config-row">
              <span className="main-config-label">
                <MapPin size={13} />
                <span>Territory</span>
              </span>
              <div className="main-continent-pills">
                {selectedEdition === 'us-states'
                  ? US_REGION_OPTIONS.map((reg) => (
                      <button
                        key={reg.id}
                        type="button"
                        className={`main-continent-pill ${selectedUsRegion === reg.id ? 'active' : ''}`}
                        onClick={() => setSelectedUsRegion(reg.id)}
                      >
                        {reg.label}
                      </button>
                    ))
                  : selectedEdition === 'br-states'
                  ? BR_REGION_OPTIONS.map((reg) => (
                      <button
                        key={reg.id}
                        type="button"
                        className={`main-continent-pill ${selectedBrRegion === reg.id ? 'active' : ''}`}
                        onClick={() => setSelectedBrRegion(reg.id)}
                      >
                        {reg.label}
                      </button>
                    ))
                  : CONTINENT_OPTIONS.map((cont) => (
                      <button
                        key={cont.id}
                        type="button"
                        className={`main-continent-pill ${selectedContinent === cont.id ? 'active' : ''}`}
                        onClick={() => setSelectedContinent(cont.id)}
                      >
                        {cont.label}
                      </button>
                    ))}
              </div>
            </div>

            <div className="main-config-row">
              <span className="main-config-label">
                <Clock size={13} />
                <span>Pacing</span>
              </span>
              <div className="main-timer-pills">
                {TIMER_OPTIONS.map(({ id, label, desc, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    className={`main-timer-pill ${selectedTimer === id ? 'active' : ''}`}
                    onClick={() => setSelectedTimer(id)}
                    title={desc}
                  >
                    <Icon size={14} />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="main-launch-footer">
              <button type="submit" className="main-btn-start-large">
                <span>{isLoggedIn ? 'Start expedition' : 'Play now as guest'}</span>
                <ArrowRight size={17} />
              </button>

              {!isLoggedIn && (
                <button
                  type="button"
                  className="main-admin-link-btn"
                  onClick={onOpenAuth}
                >
                  <LogIn size={13} />
                  <span>Sign in</span>
                </button>
              )}

              <button
                type="button"
                className="main-admin-link-btn"
                onClick={onEnableAdmin}
                title={isAdmin ? 'Admin Mode is already active' : 'Sign in as administrator'}
              >
                <ShieldCheck size={13} />
                <span>{isAdmin ? 'Admin active' : 'Admin sign in'}</span>
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Hall of Fame Strip */}
      <section className="main-widget-card leaderboard-widget" aria-label="Hall of Fame">
        <div className="main-widget-header">
          <div className="main-widget-title-group">
            <Trophy size={17} className="icon-brass" />
            <h3 className="main-widget-title">Hall of fame highlights</h3>
          </div>
          <button type="button" className="main-widget-action-btn" onClick={onOpenLeaderboard}>
            <span>Open full leaderboard</span>
            <ArrowRight size={13} />
          </button>
        </div>

        <div className="main-podium-preview">
          {topRecords.length === 0 ? (
            <div className="main-empty-records">
              <Award size={22} className="icon-dim" />
              <span>No records for this mode and region yet. Set the first time.</span>
            </div>
          ) : (
            <div className="main-podium-mini-list">
              {topRecords.map((rec, idx) => {
                const medalClass = idx === 0 ? 'gold' : idx === 1 ? 'silver' : 'bronze';
                return (
                  <div key={rec.id} className={`main-mini-podium-row ${medalClass}`}>
                    <div className="mini-podium-rank">
                      <span className={`rank-num ${medalClass}`}>{idx + 1}</span>
                      <span className="mini-podium-name">{rec.playerName}</span>
                    </div>
                    <div className="mini-podium-stat">
                      <span>{rec.mistakesCount} err</span>
                      <span className="mini-podium-time">{formatTimeElapsed(rec.timeElapsedSeconds)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Subtle Version Mark */}
      <aside className="main-screen-version-badge" aria-label={`Version: ${APP_VERSION}`}>
        <span className="main-screen-version-dot" aria-hidden="true" />
        <span className="main-screen-version-text">{APP_VERSION}</span>
      </aside>
    </div>
  );
};
