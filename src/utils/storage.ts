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

const VALID_DIFFICULTIES: readonly Difficulty[] = ['beginner', 'intermediate', 'expert', 'custom'];
const VALID_THEMES: readonly GameSettings['theme'][] = ['green-mine', 'blue-flower'];

export function clampCustomDimensions(rows: number, cols: number, mines: number) {
  const safeRows = Math.max(9, Math.min(24, Math.trunc(Number(rows)) || 9));
  const safeCols = Math.max(9, Math.min(30, Math.trunc(Number(cols)) || 9));
  const maxMines = Math.floor(safeRows * safeCols * 0.85);
  const safeMines = Math.max(10, Math.min(maxMines, Math.trunc(Number(mines)) || 10));
  return { customRows: safeRows, customCols: safeCols, customMines: safeMines };
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const difficulty: Difficulty = VALID_DIFFICULTIES.includes(parsed.difficulty)
          ? parsed.difficulty
          : DEFAULT_SETTINGS.difficulty;
        const theme = VALID_THEMES.includes(parsed.theme)
          ? parsed.theme
          : DEFAULT_SETTINGS.theme;
        const dims = clampCustomDimensions(
          typeof parsed.customRows === 'number' ? parsed.customRows : DEFAULT_SETTINGS.customRows,
          typeof parsed.customCols === 'number' ? parsed.customCols : DEFAULT_SETTINGS.customCols,
          typeof parsed.customMines === 'number' ? parsed.customMines : DEFAULT_SETTINGS.customMines
        );

        return {
          difficulty,
          ...dims,
          allowQuestionMarks:
            typeof parsed.allowQuestionMarks === 'boolean'
              ? parsed.allowQuestionMarks
              : DEFAULT_SETTINGS.allowQuestionMarks,
          soundEnabled:
            typeof parsed.soundEnabled === 'boolean'
              ? parsed.soundEnabled
              : DEFAULT_SETTINGS.soundEnabled,
          animationsEnabled:
            typeof parsed.animationsEnabled === 'boolean'
              ? parsed.animationsEnabled
              : DEFAULT_SETTINGS.animationsEnabled,
          theme,
        };
      }
    }
  } catch (e) {
    console.warn('Failed to load settings from localStorage', e);
  }
  return { ...DEFAULT_SETTINGS };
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
