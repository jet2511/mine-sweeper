import { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import type {
  Difficulty,
  GameStatus,
  CellState,
  GameSettings,
  GameStatistics,
  GameTheme,
} from './types/minesweeper';
import { DIFFICULTY_PRESETS } from './types/minesweeper';
import {
  createEmptyBoard,
  populateMines,
  revealCell,
  toggleCellFlag,
  chordCell,
  countRemainingMines,
} from './utils/minesweeperLogic';
import { soundEngine } from './utils/audio';
import {
  loadSettings,
  saveSettings,
  loadStats,
  recordGameResult,
  resetStats,
} from './utils/storage';
import { AeroWindow } from './components/AeroWindow';
import { Board } from './components/Board';
import { StatusBar } from './components/StatusBar';
import { OptionsDialog } from './components/dialogs/OptionsDialog';
import { StatsDialog } from './components/dialogs/StatsDialog';
import { HelpDialog } from './components/dialogs/HelpDialog';
import { AboutDialog } from './components/dialogs/AboutDialog';
import { GameOverModal } from './components/dialogs/GameOverModal';
import './styles/minesweeper.css';

export function App() {
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [stats, setStats] = useState<GameStatistics>(() => loadStats());

  // Board dimensions
  const getDimensions = useCallback((diff: Difficulty, cfg: GameSettings) => {
    if (diff === 'custom') {
      return {
        rows: cfg.customRows,
        cols: cfg.customCols,
        mines: cfg.customMines,
      };
    }
    return DIFFICULTY_PRESETS[diff];
  }, []);

  const { rows, cols, mines } = getDimensions(settings.difficulty, settings);

  const [board, setBoard] = useState<CellState[][]>(() => createEmptyBoard(rows, cols));
  const [status, setStatus] = useState<GameStatus>('idle');
  const [timeSeconds, setTimeSeconds] = useState<number>(0);
  const [activeDialog, setActiveDialog] = useState<
    'options' | 'stats' | 'help' | 'about' | 'gameover' | null
  >(null);

  const timerRef = useRef<number | null>(null);
  const gameOverTimerRef = useRef<number | null>(null);

  // Sync sound setting
  useEffect(() => {
    soundEngine.enabled = settings.soundEnabled;
  }, [settings.soundEnabled]);

  // Reset or Start New Game
  const initGame = useCallback((diff: Difficulty, cfg: GameSettings) => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (gameOverTimerRef.current) {
      clearTimeout(gameOverTimerRef.current);
      gameOverTimerRef.current = null;
    }
    const dim = getDimensions(diff, cfg);
    setBoard(createEmptyBoard(dim.rows, dim.cols));
    setStatus('idle');
    setTimeSeconds(0);
    setActiveDialog(null);
  }, [getDimensions, setActiveDialog]);

  // Timer lifecycle
  useEffect(() => {
    if (status === 'playing') {
      timerRef.current = window.setInterval(() => {
        setTimeSeconds((prev) => (prev < 9999 ? prev + 1 : prev));
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status]);

  // Handle Win / Loss records
  const handleGameEnd = useCallback((newStatus: 'won' | 'lost', finalBoard: CellState[][]) => {
    setStatus(newStatus);
    setBoard(finalBoard);

    if (newStatus === 'won') {
      soundEngine.playWin();
      if (settings.animationsEnabled) {
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
      const updated = recordGameResult(settings.difficulty, true, timeSeconds);
      setStats(updated);
    } else {
      soundEngine.playExplosion();
      const updated = recordGameResult(settings.difficulty, false, timeSeconds);
      setStats(updated);
    }

    if (gameOverTimerRef.current) {
      clearTimeout(gameOverTimerRef.current);
    }
    gameOverTimerRef.current = window.setTimeout(() => {
      setActiveDialog('gameover');
      gameOverTimerRef.current = null;
    }, 600);
  }, [settings.difficulty, settings.animationsEnabled, timeSeconds, setActiveDialog]);

  useEffect(() => {
    return () => {
      if (gameOverTimerRef.current) {
        clearTimeout(gameOverTimerRef.current);
      }
    };
  }, []);

  // Left click: Reveal
  const handleCellClick = useCallback((r: number, c: number) => {
    if (status === 'won' || status === 'lost') return;

    let currentBoard = board;

    // First click: guaranteed opening
    if (status === 'idle') {
      currentBoard = populateMines(board, rows, cols, mines, r, c);
      setStatus('playing');
    }

    const cell = currentBoard[r][c];
    if (cell.isRevealed || cell.isFlagged) return;

    const result = revealCell(currentBoard, r, c);

    if (result.hitMine) {
      handleGameEnd('lost', result.newBoard);
    } else if (result.gameWon) {
      handleGameEnd('won', result.newBoard);
    } else {
      soundEngine.playClick();
      setBoard(result.newBoard);
    }
  }, [board, cols, handleGameEnd, mines, rows, status]);

  // Right click: Flag / Question
  const handleCellRightClick = useCallback((r: number, c: number) => {
    if (status === 'won' || status === 'lost') return;

    const cell = board[r][c];
    if (cell.isRevealed) return;

    if (!cell.isFlagged && !cell.isQuestion) {
      soundEngine.playFlag();
    } else {
      soundEngine.playUnflag();
    }

    const newBoard = toggleCellFlag(board, r, c, settings.allowQuestionMarks);
    setBoard(newBoard);
  }, [board, settings.allowQuestionMarks, status]);

  // Chord: Middle Click, Left+Right Click, or Double Click on revealed number
  const handleCellChord = useCallback((r: number, c: number) => {
    if (status !== 'playing') return;

    const result = chordCell(board, r, c);
    if (result.revealedCount > 0) {
      if (result.hitMine) {
        handleGameEnd('lost', result.newBoard);
      } else if (result.gameWon) {
        handleGameEnd('won', result.newBoard);
      } else {
        soundEngine.playChord();
        setBoard(result.newBoard);
      }
    }
  }, [board, handleGameEnd, status]);

  // Keyboard shortcuts (F2, F4, F5, F7, F1, Esc)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveDialog(null);
        return;
      }

      if (activeDialog !== null) return;

      if (e.key === 'F2') {
        e.preventDefault();
        initGame(settings.difficulty, settings);
      } else if (e.key === 'F4') {
        e.preventDefault();
        setActiveDialog('stats');
      } else if (e.key === 'F5') {
        e.preventDefault();
        setActiveDialog('options');
      } else if (e.key === 'F7') {
        e.preventDefault();
        setSettings((prev) => {
          const nextTheme: GameTheme = prev.theme === 'green-mine' ? 'blue-flower' : 'green-mine';
          const updated: GameSettings = { ...prev, theme: nextTheme };
          saveSettings(updated);
          return updated;
        });
      } else if (e.key === 'F1') {
        e.preventDefault();
        setActiveDialog('help');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeDialog, initGame, settings]);

  const handleSaveSettings = (newSettings: GameSettings) => {
    saveSettings(newSettings);
    setSettings(newSettings);
    initGame(newSettings.difficulty, newSettings);
  };

  const handleResetStats = () => {
    const updated = resetStats();
    setStats(updated);
  };

  const toggleTheme = () => {
    setSettings((prev) => {
      const nextTheme: GameTheme = prev.theme === 'green-mine' ? 'blue-flower' : 'green-mine';
      const updated: GameSettings = { ...prev, theme: nextTheme };
      saveSettings(updated);
      return updated;
    });
  };

  const remainingMines = countRemainingMines(board, mines);

  return (
    <div className={`desktop-container ${settings.animationsEnabled ? '' : 'no-animations'}`}>
      <AeroWindow
        animationsEnabled={settings.animationsEnabled}
        isModalOpen={activeDialog !== null}
        gameStatus={status}
        onNewGame={() => initGame(settings.difficulty, settings)}
        onOpenOptions={() => setActiveDialog('options')}
        onOpenStats={() => setActiveDialog('stats')}
        onToggleTheme={toggleTheme}
        onOpenHelp={() => setActiveDialog('help')}
        onOpenAbout={() => setActiveDialog('about')}
      >
        <Board
          board={board}
          theme={settings.theme}
          gameStatus={status}
          onCellClick={handleCellClick}
          onCellRightClick={handleCellRightClick}
          onCellChord={handleCellChord}
        />

        <StatusBar
          timeSeconds={timeSeconds}
          remainingMines={remainingMines}
          theme={settings.theme}
        />
      </AeroWindow>

      {/* Modals & Dialogs */}
      {activeDialog === 'options' && (
        <OptionsDialog
          settings={settings}
          isOpen={true}
          onClose={() => setActiveDialog(null)}
          onSave={handleSaveSettings}
        />
      )}

      {activeDialog === 'stats' && (
        <StatsDialog
          stats={stats}
          currentDifficulty={settings.difficulty}
          isOpen={true}
          onClose={() => setActiveDialog(null)}
          onReset={handleResetStats}
        />
      )}

      <HelpDialog
        isOpen={activeDialog === 'help'}
        onClose={() => setActiveDialog(null)}
      />

      <AboutDialog
        isOpen={activeDialog === 'about'}
        onClose={() => setActiveDialog(null)}
      />

      <GameOverModal
        isOpen={activeDialog === 'gameover'}
        status={status}
        timeSeconds={timeSeconds}
        onPlayAgain={() => initGame(settings.difficulty, settings)}
        onClose={() => setActiveDialog(null)}
      />
    </div>
  );
}

export default App;
