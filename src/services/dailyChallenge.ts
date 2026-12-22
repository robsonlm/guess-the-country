import { Country } from '../types/game';

export interface DailyChallengeRound {
  target: Country;
  options: Country[];
}

export interface DailyChallengeResult {
  dateKey: string;
  correctCount: number;
  total: number;
  results: boolean[]; // true = right, false = wrong
  completedAt: string;
}

const DAILY_STORAGE_PREFIX = 'guessTheCountry.daily.';

export function getTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateDailyChallenge(
  countries: Country[],
  dateKey: string = getTodayKey(),
  count: number = 10
): DailyChallengeRound[] {
  if (countries.length < 4) return [];
  const rng = createRng(hashSeed(`atlas-daily-${dateKey}`));
  const pool = shuffleWithRng(countries, rng);
  const targets = pool.slice(0, Math.min(count, pool.length));

  return targets.map((target) => {
    const distractors = shuffleWithRng(
      countries.filter((c) => c.alpha2 !== target.alpha2),
      rng
    ).slice(0, 3);
    const options = shuffleWithRng([target, ...distractors], rng);
    return { target, options };
  });
}

export function formatDailyShareText(result: DailyChallengeResult): string {
  const tiles = result.results.map((ok) => (ok ? '🟩' : '🟥')).join('');
  return `Atlas Daily ${result.dateKey} — ${result.correctCount}/${result.total}\n${tiles}`;
}

export function loadDailyResult(dateKey: string = getTodayKey()): DailyChallengeResult | null {
  try {
    const raw = localStorage.getItem(`${DAILY_STORAGE_PREFIX}${dateKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DailyChallengeResult;
    if (!parsed || typeof parsed.correctCount !== 'number' || !Array.isArray(parsed.results)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveDailyResult(result: DailyChallengeResult): void {
  try {
    localStorage.setItem(`${DAILY_STORAGE_PREFIX}${result.dateKey}`, JSON.stringify(result));
  } catch {
    // ignore storage quota errors
  }
}
