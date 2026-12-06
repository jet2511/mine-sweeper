import type { Difficulty, GameSettings, GameStatistics } from '../types/minesweeper';

const SETTINGS_KEY = 'minesweeper_settings_v1';
const STATS_KEY = 'minesweeper_stats_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  difficulty: 'expert', // Matches the user's screenshot (16x30, 99 mines)
  customRows: 16,
  customCols: 30,
  customMines: 99,
  allowQuestionMarks: true,
  soundEnabled: true,
  animationsEnabled: true,
  theme: 'green-mine',
};

const DEFAULT_DIFF_STATS = {
  played: 0,
  won: 0,
  bestTime: null,
  currentStreak: 0,
  bestStreak: 0,
};

export const DEFAULT_STATS: GameStatistics = {
  beginner: { ...DEFAULT_DIFF_STATS },
  intermediate: { ...DEFAULT_DIFF_STATS },
  expert: { ...DEFAULT_DIFF_STATS },
  custom: { ...DEFAULT_DIFF_STATS },
};

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.warn('Failed to load settings from localStorage', e);
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn('Failed to save settings to localStorage', e);
  }
}

function createDefaultStats(): GameStatistics {
  return {
    beginner: { ...DEFAULT_DIFF_STATS },
    intermediate: { ...DEFAULT_DIFF_STATS },
    expert: { ...DEFAULT_DIFF_STATS },
    custom: { ...DEFAULT_DIFF_STATS },
  };
}

export function loadStats(): GameStatistics {
  const defaults = createDefaultStats();
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return {
          beginner: { ...defaults.beginner, ...(parsed.beginner ?? {}) },
          intermediate: { ...defaults.intermediate, ...(parsed.intermediate ?? {}) },
          expert: { ...defaults.expert, ...(parsed.expert ?? {}) },
          custom: { ...defaults.custom, ...(parsed.custom ?? {}) },
        };
      }
    }
  } catch (e) {
    console.warn('Failed to load stats from localStorage', e);
  }
  return defaults;
}

export function saveStats(stats: GameStatistics): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch (e) {
    console.warn('Failed to save stats to localStorage', e);
  }
}

export function recordGameResult(
  difficulty: Difficulty,
  won: boolean,
  timeSeconds: number
): GameStatistics {
  const stats = loadStats();
  const current = stats[difficulty] || { ...DEFAULT_DIFF_STATS };

  current.played += 1;
  if (won) {
    current.won += 1;
    current.currentStreak += 1;
    if (current.currentStreak > current.bestStreak) {
      current.bestStreak = current.currentStreak;
    }
    if (current.bestTime === null || timeSeconds < current.bestTime) {
      current.bestTime = timeSeconds;
    }
  } else {
    current.currentStreak = 0;
  }

  stats[difficulty] = current;
  saveStats(stats);
  return stats;
}

export function resetStats(): GameStatistics {
  const fresh = createDefaultStats();
  saveStats(fresh);
  return fresh;
}
