import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { Calendar, Check, Copy, X, ArrowRight, Flag } from 'lucide-react';
import { Country } from '../types/game';
import {
  generateDailyChallenge,
  getTodayKey,
  loadDailyResult,
  saveDailyResult,
  formatDailyShareText,
  DailyChallengeResult,
} from '../services/dailyChallenge';
import { recordMiss, decrementMiss } from '../services/missTracker';
import { ProgressiveFlag } from './ProgressiveFlag';

interface DailyChallengeModalProps {
  isOpen: boolean;
  onClose: () => void;
  countries: Country[];
}

export const DailyChallengeModal: React.FC<DailyChallengeModalProps> = ({
  isOpen,
  onClose,
  countries,
}) => {
  const dateKey = useMemo(() => getTodayKey(), []);
  const rounds = useMemo(
    () => generateDailyChallenge(countries, dateKey, 10),
    [countries, dateKey]
  );

  const [savedResult, setSavedResult] = useState<DailyChallengeResult | null>(() =>
    loadDailyResult(dateKey)
  );
  const [step, setStep] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [selectedAlpha, setSelectedAlpha] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const currentRound = rounds[step];

  const handleSelect = useCallback(
    (alpha2: string) => {
      if (!currentRound || selectedAlpha !== null || savedResult) return;
      const isCorrect = alpha2 === currentRound.target.alpha2;
      setSelectedAlpha(alpha2);

      if (isCorrect) {
        decrementMiss(currentRound.target.alpha2);
      } else {
        recordMiss(currentRound.target.alpha2);
      }

      const nextResults = [...results, isCorrect];
      window.setTimeout(() => {
        setSelectedAlpha(null);
        setResults(nextResults);
        if (step + 1 >= rounds.length) {
          const finalResult: DailyChallengeResult = {
            dateKey,
            correctCount: nextResults.filter(Boolean).length,
            total: rounds.length,
            results: nextResults,
            completedAt: new Date().toISOString(),
          };
          saveDailyResult(finalResult);
          setSavedResult(finalResult);
        } else {
          setStep((prev) => prev + 1);
        }
      }, 650);
    },
    [currentRound, selectedAlpha, savedResult, results, step, rounds.length, dateKey]
  );

  useEffect(() => {
    if (!isOpen || !currentRound || savedResult || selectedAlpha !== null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const idx = parseInt(e.key, 10) - 1;
      if (idx >= 0 && idx < currentRound.options.length) {
        handleSelect(currentRound.options[idx].alpha2);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, currentRound, savedResult, selectedAlpha, handleSelect]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    if (!savedResult) return;
    try {
      await navigator.clipboard.writeText(formatDailyShareText(savedResult));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div
      className="modal-overlay fade-in"
      style={{ zIndex: 120 }}
      role="dialog"
      aria-modal="true"
      aria-label="Daily Atlas Challenge"
      onClick={onClose}
    >
      <div
        className="modal-content"
        style={{ maxWidth: 540 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <Calendar size={18} style={{ color: 'var(--primary-light)' }} />
            <div>
              <h2 className="modal-title" style={{ margin: 0, fontSize: '1.1rem' }}>
                Daily Atlas Challenge
              </h2>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {dateKey} • 10 shared flags
              </span>
            </div>
          </div>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close Daily Challenge">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {savedResult ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center', textAlign: 'center' }}>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--primary-light)', fontFamily: 'var(--font-heading)' }}>
                {savedResult.correctCount} / {savedResult.total}
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Today&apos;s expedition is complete. Come back tomorrow for a new set of 10 flags.
              </p>
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                {savedResult.results.map((ok, i) => (
                  <span
                    key={i}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      background: ok ? 'var(--success)' : 'var(--danger)',
                      display: 'inline-block',
                    }}
                    aria-label={ok ? 'Correct' : 'Wrong'}
                  />
                ))}
              </div>
              <button type="button" className="main-btn-start-large" style={{ width: '100%' }} onClick={handleCopy}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                <span>{copied ? 'Copied result card' : 'Copy shareable result'}</span>
              </button>
            </div>
          ) : !currentRound ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>
              Loading country data…
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
              {/* Progress Bar */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Flag size={13} style={{ color: 'var(--primary-light)' }} />
                  Flag {step + 1} of {rounds.length}
                </span>
                <span>{results.filter(Boolean).length} correct</span>
              </div>

              <div style={{ display: 'flex', gap: '0.25rem' }}>
                {rounds.map((_, idx) => (
                  <span
                    key={idx}
                    style={{
                      flex: 1,
                      height: 4,
                      borderRadius: 999,
                      background:
                        idx < results.length
                          ? results[idx]
                            ? 'var(--success)'
                            : 'var(--danger)'
                          : idx === step
                          ? 'var(--primary)'
                          : 'var(--surface-subtle)',
                    }}
                  />
                ))}
              </div>

              {/* Flag Specimen */}
              <div className="flag-specimen-frame" style={{ maxWidth: '100%', minHeight: 140 }}>
                <div className="flag-image-wrapper" style={{ maxWidth: 260, height: 150 }}>
                  <ProgressiveFlag
                    key={currentRound.target.alpha2}
                    alpha2={currentRound.target.alpha2}
                    name={currentRound.target.name}
                    flagUrl={currentRound.target.flagUrl}
                    lowFlagUrl={currentRound.target.lowFlagUrl}
                    className="flag-image"
                    alt="Daily challenge flag"
                  />
                </div>
              </div>

              {/* Choices */}
              <div className="choices-grid" style={{ gap: '0.5rem' }}>
                {currentRound.options.map((opt, idx) => {
                  const isPicked = selectedAlpha === opt.alpha2;
                  const isCorrect = opt.alpha2 === currentRound.target.alpha2;
                  const stateClass =
                    selectedAlpha !== null
                      ? isCorrect
                        ? 'is-correct'
                        : isPicked
                        ? 'is-wrong'
                        : ''
                      : '';
                  return (
                    <button
                      key={opt.alpha2}
                      type="button"
                      className={`choice-btn ${stateClass}`}
                      disabled={selectedAlpha !== null}
                      onClick={() => handleSelect(opt.alpha2)}
                    >
                      <span className="choice-name">{opt.name}</span>
                      <span className="choice-key" aria-hidden="true">
                        {idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', fontSize: '0.75rem', color: 'var(--text-dim)', gap: '0.3rem', alignItems: 'center' }}>
                <ArrowRight size={12} />
                <span>Press keys 1–4 to answer quickly</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
