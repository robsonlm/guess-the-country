import React from 'react';
import { Compass } from 'lucide-react';
import { Country } from '../types/game';

interface ReverseFlagCardProps {
  targetCountry: Country;
}

export const ReverseFlagCard: React.FC<ReverseFlagCardProps> = ({ targetCountry }) => {
  return (
    <div className="reverse-flag-card pop-in" id="game-area">
      <div className="flag-header-tag">
        <Compass size={13} />
        <span>Find the matching flag</span>
      </div>

      <div className="reverse-country-container">
        <h2 className="reverse-country-name">{targetCountry.name}</h2>
        {targetCountry.capital && (
          <p className="reverse-country-clue">
            Capital: <strong>{targetCountry.capital}</strong> &nbsp;/&nbsp; Region:{' '}
            <strong>{targetCountry.region}</strong>
          </p>
        )}
      </div>

      <div className="reverse-subtext">
        <span>Select the correct plate below</span>
      </div>
    </div>
  );
};
