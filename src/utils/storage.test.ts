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

  it('falls back safely when settings in localStorage are corrupted or invalid', () => {
    localStorage.setItem('minesweeper_settings_v1', '{invalid json');
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);

    localStorage.setItem(
      'minesweeper_settings_v1',
      JSON.stringify({
        difficulty: 'nightmare',
        theme: 'neon',
        customRows: 999,
        customCols: -5,
        customMines: 9999,
        soundEnabled: 'yes',
      })
    );
    const sanitized = loadSettings();
    expect(sanitized.difficulty).toBe(DEFAULT_SETTINGS.difficulty);
    expect(sanitized.theme).toBe(DEFAULT_SETTINGS.theme);
    expect(sanitized.customRows).toBe(24);
    expect(sanitized.customCols).toBe(9);
    expect(sanitized.customMines).toBe(Math.floor(24 * 9 * 0.85));
    expect(sanitized.soundEnabled).toBe(DEFAULT_SETTINGS.soundEnabled);
  });

  it('updates bestTime and resets currentStreak on loss in recordGameResult', () => {
    recordGameResult('intermediate', true, 50);
    const faster = recordGameResult('intermediate', true, 30);
    expect(faster.intermediate.bestTime).toBe(30);
    expect(faster.intermediate.currentStreak).toBe(2);
    expect(faster.intermediate.bestStreak).toBe(2);

    const lost = recordGameResult('intermediate', false, 15);
    expect(lost.intermediate.played).toBe(3);
    expect(lost.intermediate.won).toBe(2);
    expect(lost.intermediate.currentStreak).toBe(0);
    expect(lost.intermediate.bestStreak).toBe(2);
    expect(lost.intermediate.bestTime).toBe(30);
  });
});
