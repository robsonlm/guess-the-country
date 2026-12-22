import { describe, it, expect, beforeEach } from 'vitest';
import {
  recordMiss,
  decrementMiss,
  loadMissCounts,
  getWeakFlagAlphas,
} from './missTracker';

const memoryStorage = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => { store[k] = v; },
    removeItem: (k: string) => { delete store[k]; },
    clear: () => { store = {}; },
  };
})();

Object.defineProperty(globalThis, 'localStorage', { value: memoryStorage, writable: true });

describe('missTracker', () => {
  beforeEach(() => {
    memoryStorage.clear();
  });

  it('records and increments misses per country code', () => {
    recordMiss('BR');
    recordMiss('JP');
    recordMiss('BR');
    expect(loadMissCounts()).toEqual({ BR: 2, JP: 1 });
  });

  it('sorts weak flags by highest miss count first', () => {
    recordMiss('DE');
    recordMiss('BR');
    recordMiss('BR');
    recordMiss('BR');
    recordMiss('FR');
    recordMiss('FR');
    expect(getWeakFlagAlphas(loadMissCounts(), 2)).toEqual(['BR', 'FR']);
  });

  it('decrements and removes entries when mastered', () => {
    recordMiss('IT');
    recordMiss('IT');
    decrementMiss('IT');
    expect(loadMissCounts()).toEqual({ IT: 1 });
    decrementMiss('IT');
    expect(loadMissCounts()).toEqual({});
  });
});
