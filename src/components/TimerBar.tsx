import React from 'react';
import { Timer } from 'lucide-react';
import { TimerMode } from '../types/game';

interface TimerBarProps {
  timerMode: TimerMode;
  timeLeft: number;
  maxTime: number;
}

export const TimerBar: React.FC<TimerBarProps> = ({ timerMode, timeLeft, maxTime }) => {
  if (timerMode === 'relaxed') return null;

  const fraction = Math.max(0, Math.min(1, timeLeft / (maxTime || 10)));
  const isCritical = timeLeft <= 3;

  return (
    <div className={`timer-bar-container ${isCritical ? 'critical' : ''}`}>
      <div className="timer-info-row">
        <div className="timer-label">
          <Timer size={13} className="timer-icon" />
          <span>Speed timer</span>
        </div>
        <span className="timer-digits">{timeLeft}s</span>
      </div>

      <div className="timer-track">
        <div
          className={`timer-fill ${isCritical ? 'critical' : ''}`}
          style={{ transform: `scaleX(${fraction})` }}
        />
      </div>
    </div>
  );
};
