export type Difficulty = 'beginner' | 'intermediate' | 'expert' | 'custom';

export type GameStatus = 'idle' | 'playing' | 'won' | 'lost';

export type CellState = {
  row: number;
  col: number;
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  isQuestion: boolean;
  isExploded?: boolean;
  isWrongFlag?: boolean;
  neighborMines: number;
  revealDelayMs?: number;
};

export interface DifficultyConfig {
  name: string;
  rows: number;
  cols: number;
  mines: number;
}

export const DIFFICULTY_PRESETS: Record<Exclude<Difficulty, 'custom'>, DifficultyConfig> = {
  beginner: { name: 'Beginner', rows: 9, cols: 9, mines: 10 },
  intermediate: { name: 'Intermediate', rows: 16, cols: 16, mines: 40 },
  expert: { name: 'Expert', rows: 16, cols: 30, mines: 99 },
};

export type GameTheme = 'green-mine' | 'blue-flower';

export interface GameSettings {
  difficulty: Difficulty;
  customRows: number;
  customCols: number;
  customMines: number;
  allowQuestionMarks: boolean;
  soundEnabled: boolean;
  animationsEnabled: boolean;
  theme: GameTheme;
}

export interface DifficultyStats {
  played: number;
  won: number;
  bestTime: number | null; // in seconds
  currentStreak: number;
  bestStreak: number;
}

export type GameStatistics = Record<Difficulty, DifficultyStats>;
