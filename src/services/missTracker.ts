const MISS_TRACKER_KEY = 'guessTheCountry.missCounts.v1';

export type MissCountMap = Record<string, number>;

export function loadMissCounts(): MissCountMap {
  try {
    const raw = localStorage.getItem(MISS_TRACKER_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as MissCountMap;
  } catch {
    return {};
  }
}

export function saveMissCounts(counts: MissCountMap): void {
  try {
    localStorage.setItem(MISS_TRACKER_KEY, JSON.stringify(counts));
  } catch {
    // ignore storage errors
  }
}

export function recordMiss(alpha2: string): MissCountMap {
  if (!alpha2) return loadMissCounts();
  const counts = loadMissCounts();
  counts[alpha2] = (counts[alpha2] || 0) + 1;
  saveMissCounts(counts);
  return counts;
}

export function decrementMiss(alpha2: string): MissCountMap {
  if (!alpha2) return loadMissCounts();
  const counts = loadMissCounts();
  if (!counts[alpha2]) return counts;
  if (counts[alpha2] <= 1) {
    delete counts[alpha2];
  } else {
    counts[alpha2] -= 1;
  }
  saveMissCounts(counts);
  return counts;
}

export function getWeakFlagAlphas(counts: MissCountMap, limit: number = 12): string[] {
  return Object.entries(counts)
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([alpha]) => alpha);
}
