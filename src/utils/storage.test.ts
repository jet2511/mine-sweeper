import { describe, it, expect, beforeEach } from 'vitest';
import {
  DEFAULT_STATS,
  loadStats,
  recordGameResult,
  resetStats,
  loadSettings,
  saveSettings,
  DEFAULT_SETTINGS,
} from './storage';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
}

describe('storage utilities', () => {
  beforeEach(() => {
    (globalThis as unknown as { localStorage: ReturnType<typeof createMemoryStorage> }).localStorage =
      createMemoryStorage();
  });

  it('merges partial stats safely with defaults', () => {
    localStorage.setItem(
      'minesweeper_stats_v1',
      JSON.stringify({ beginner: { played: 3, won: 2 } })
    );
    const stats = loadStats();
    expect(stats.beginner.played).toBe(3);
    expect(stats.beginner.won).toBe(2);
    expect(stats.beginner.bestTime).toBeNull();
    expect(stats.expert.played).toBe(0);
  });

  it('returns fresh stats object on resetStats without mutating DEFAULT_STATS', () => {
    recordGameResult('beginner', true, 12);
    const reset = resetStats();
    reset.beginner.played = 99;
    expect(DEFAULT_STATS.beginner.played).toBe(0);
  });

  it('persists and loads settings', () => {
    saveSettings({ ...DEFAULT_SETTINGS, soundEnabled: false });
    expect(loadSettings().soundEnabled).toBe(false);
  });
});
