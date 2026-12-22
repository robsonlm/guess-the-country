import { describe, it, expect } from 'vitest';
import {
  generateDailyChallenge,
  formatDailyShareText,
  getTodayKey,
} from './dailyChallenge';
import { Country } from '../types/game';

const MOCK_COUNTRIES: Country[] = Array.from({ length: 20 }, (_, i) => ({
  name: `Country ${i + 1}`,
  alpha2: `C${String(i).padStart(1, '0')}`,
  region: 'Europe',
  capital: `Capital ${i + 1}`,
  mapUrl: `https://example.com/${i}`,
  flagUrl: `/flags/c${i}.png`,
}));

describe('dailyChallenge', () => {
  it('formats date keys as YYYY-MM-DD', () => {
    expect(getTodayKey(new Date(2026, 11, 22))).toBe('2026-12-22');
  });

  it('generates identical rounds for the same date seed', () => {
    const a = generateDailyChallenge(MOCK_COUNTRIES, '2026-12-22', 10);
    const b = generateDailyChallenge(MOCK_COUNTRIES, '2026-12-22', 10);
    expect(a.length).toBe(10);
    expect(a.map((r) => r.target.alpha2)).toEqual(b.map((r) => r.target.alpha2));
    a.forEach((round) => {
      expect(round.options.length).toBe(4);
      expect(round.options.some((o) => o.alpha2 === round.target.alpha2)).toBe(true);
    });
  });

  it('generates different sequences for different dates', () => {
    const a = generateDailyChallenge(MOCK_COUNTRIES, '2026-12-22', 10);
    const b = generateDailyChallenge(MOCK_COUNTRIES, '2026-12-23', 10);
    expect(a.map((r) => r.target.alpha2)).not.toEqual(b.map((r) => r.target.alpha2));
  });

  it('formats shareable result card accurately', () => {
    const text = formatDailyShareText({
      dateKey: '2026-12-22',
      correctCount: 2,
      total: 3,
      results: [true, false, true],
      completedAt: '2026-12-22T10:00:00Z',
    });
    expect(text).toContain('Atlas Daily 2026-12-22 — 2/3');
    expect(text).toContain('🟩🟥🟩');
  });
});
