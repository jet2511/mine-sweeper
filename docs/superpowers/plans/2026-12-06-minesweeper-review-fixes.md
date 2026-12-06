# Minesweeper Code Review Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix all Critical and Important bugs identified in the repository code review (broken `GameOverModal` close flow, missing `isWrongFlag` visual state, stale `OptionsDialog` state, `Board` chording/memo issues, logic/storage edge cases, and incomplete tests) and clean up unused template assets.

**Architecture:** Keep the existing clean separation between pure game/storage utilities (`src/utils/`) and React UI components (`src/components/`). Fix modal visibility and state synchronization cleanly at the `App` boundary, make `Cell` rendering and `Board` mouse chording predictable without breaking `React.memo`, and cover all fixes with Vitest unit/SSR tests without adding new external dependencies.

**Tech Stack:** React 19, TypeScript, Vite 8, Vitest 5, oxlint, Web Audio API.

---

### File Structure

| File | Responsibility / Change |
|------|------------------------|
| `src/components/dialogs/GameOverModal.tsx` | Respect `isOpen` prop so closing the modal works and respects the 600ms delay |
| `src/App.tsx` | Track `gameOverTimerRef`, pass `isOpen` to `GameOverModal`, conditionally mount `OptionsDialog`/`StatsDialog`, stabilize `handleCellClick`/`handleCellRightClick`/`handleCellChord` |
| `src/components/Cell.tsx` | Apply `wrong-flag` class on unrevealed wrong-flagged cells, preserve theme icon (`FlowerIcon`/`FlagIcon`), remove unused `onMouseEnter` |
| `src/components/Board.tsx` | Fix chording trigger (middle-click, double-click, or left+right without single-left misfire), prevent post-chord `click`, pass stable callbacks to `Cell` |
| `src/components/dialogs/StatsDialog.tsx` | Accept `currentDifficulty` prop to default-select active difficulty |
| `src/utils/minesweeperLogic.ts` | Use index pointer in flood-fill BFS, clear `isQuestion` when auto-flagging/revealing on game end |
| `src/utils/storage.ts` | Deep-merge `loadStats()` per difficulty, return fresh clone in `resetStats()` |
| `src/utils/audio.ts` | Safely `.catch(() => {})` on `AudioContext.resume()` |
| `src/utils/minesweeperLogic.test.ts` | Fix broken `neighborMines` test, add `chordCell` mine-hit + `revealCell` guard tests |
| `src/utils/storage.test.ts` | Unit tests for `loadSettings`, `loadStats`, `recordGameResult`, `resetStats` |
| `src/components/Cell.test.tsx` | SSR render tests for `isWrongFlag` class and theme icon |
| `src/components/dialogs/GameOverModal.test.tsx` | SSR render tests for `isOpen` behavior |
| Unused Vite template files | Remove `src/App.css`, `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg`, `public/icons.svg` |

---

### Task 1: Fix `GameOverModal` Visibility and Timer Cleanup

**Files:**
- Modify: `src/components/dialogs/GameOverModal.tsx:5-20`
- Modify: `src/App.tsx:63-125,292-297`
- Create: `src/components/dialogs/GameOverModal.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `src/components/dialogs/GameOverModal.test.tsx`:

```tsx
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { GameOverModal } from './GameOverModal';

describe('GameOverModal', () => {
  it('renders nothing when isOpen is false even if status is won or lost', () => {
    const htmlWon = renderToStaticMarkup(
      <GameOverModal
        isOpen={false}
        status="won"
        timeSeconds={42}
        onPlayAgain={() => {}}
        onClose={() => {}}
      />
    );
    const htmlLost = renderToStaticMarkup(
      <GameOverModal
        isOpen={false}
        status="lost"
        timeSeconds={10}
        onPlayAgain={() => {}}
        onClose={() => {}}
      />
    );

    expect(htmlWon).toBe('');
    expect(htmlLost).toBe('');
  });

  it('renders modal content when isOpen is true and status is won or lost', () => {
    const html = renderToStaticMarkup(
      <GameOverModal
        isOpen={true}
        status="won"
        timeSeconds={42}
        onPlayAgain={() => {}}
        onClose={() => {}}
      />
    );

    expect(html).toContain('Congratulations! You Won!');
    expect(html).toContain('42 seconds');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/dialogs/GameOverModal.test.tsx`
Expected: FAIL because `isOpen` prop does not exist on `GameOverModalProps` and `GameOverModal` ignores `isOpen`.

- [ ] **Step 3: Implement `isOpen` in `GameOverModal.tsx` and timer cleanup in `App.tsx`**

Update `src/components/dialogs/GameOverModal.tsx`:

```tsx
import React from 'react';
import type { GameStatus } from '../../types/minesweeper';
import { MineIcon } from '../icons/Icons';

interface GameOverModalProps {
  isOpen: boolean;
  status: GameStatus;
  timeSeconds: number;
  onPlayAgain: () => void;
  onClose: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  status,
  timeSeconds,
  onPlayAgain,
  onClose,
}) => {
  if (!isOpen || (status !== 'won' && status !== 'lost')) return null;
```

Update `src/App.tsx`:
- Add `const gameOverTimerRef = useRef<number | null>(null);` next to `timerRef`.
- In `initGame`:
```tsx
    if (gameOverTimerRef.current) {
      clearTimeout(gameOverTimerRef.current);
      gameOverTimerRef.current = null;
    }
```
- In `handleGameEnd`:
```tsx
    if (gameOverTimerRef.current) {
      clearTimeout(gameOverTimerRef.current);
    }
    gameOverTimerRef.current = window.setTimeout(() => {
      setActiveDialog('gameover');
      gameOverTimerRef.current = null;
    }, 600);
```
- Add unmount cleanup effect:
```tsx
  useEffect(() => {
    return () => {
      if (gameOverTimerRef.current) {
        clearTimeout(gameOverTimerRef.current);
      }
    };
  }, []);
```
- Pass `isOpen={activeDialog === 'gameover'}` to `<GameOverModal />`:
```tsx
      <GameOverModal
        isOpen={activeDialog === 'gameover'}
        status={status}
        timeSeconds={timeSeconds}
        onPlayAgain={() => initGame(settings.difficulty, settings)}
        onClose={() => setActiveDialog(null)}
      />
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/dialogs/GameOverModal.test.tsx`
Expected: PASS (2 passed).

- [ ] **Step 5: Commit**

```bash
git add src/components/dialogs/GameOverModal.tsx src/components/dialogs/GameOverModal.test.tsx src/App.tsx
git commit -m "fix: respect isOpen in GameOverModal and clean up gameover timeout"
```

---

### Task 2: Fix `isWrongFlag` Class and Theme Icon in `Cell.tsx`

**Files:**
- Modify: `src/components/Cell.tsx:28-60`
- Create: `src/components/Cell.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `src/components/Cell.test.tsx`:

```tsx
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Cell } from './Cell';
import type { CellState } from '../types/minesweeper';

const baseCell: CellState = {
  row: 0,
  col: 0,
  isMine: false,
  isRevealed: false,
  isFlagged: true,
  isQuestion: false,
  isWrongFlag: true,
  neighborMines: 0,
};

describe('Cell', () => {
  it('applies wrong-flag class on unrevealed wrong-flagged cell', () => {
    const html = renderToStaticMarkup(
      <Cell
        cell={baseCell}
        theme="green-mine"
        onLeftClick={() => {}}
        onRightClick={() => {}}
        onMouseDown={() => {}}
        onMouseUp={() => {}}
        onDoubleClick={() => {}}
      />
    );

    expect(html).toContain('unrevealed');
    expect(html).toContain('wrong-flag');
  });

  it('renders FlowerIcon SVG for flagged cell in blue-flower theme even when wrong-flagged', () => {
    const html = renderToStaticMarkup(
      <Cell
        cell={baseCell}
        theme="blue-flower"
        onLeftClick={() => {}}
        onRightClick={() => {}}
        onMouseDown={() => {}}
        onMouseUp={() => {}}
        onDoubleClick={() => {}}
      />
    );

    expect(html).toContain('wrong-flag');
    expect(html).toContain('petalGrad');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/Cell.test.tsx`
Expected: FAIL (`wrong-flag` is missing from `html` and `petalGrad` is missing when `isWrongFlag` is true).

- [ ] **Step 3: Update `Cell.tsx` class and icon rendering**

Update `src/components/Cell.tsx`:

```tsx
  const getClassName = () => {
    const classes = ['cell-tile'];

    if (!isRevealed) {
      classes.push('unrevealed');
      if (isPressed) classes.push('pressed');
      if (isWrongFlag) classes.push('wrong-flag');
    } else {
      classes.push('revealed');
      if (isExploded) {
        classes.push('exploded');
      } else if (neighborMines > 0 && !isMine) {
        classes.push(`num-${neighborMines}`);
      }
    }

    return classes.join(' ');
  };

  const renderContent = () => {
    // If flagged
    if (isFlagged) {
      const icon = theme === 'blue-flower' ? <FlowerIcon size={18} /> : <FlagIcon size={18} />;
      if (isWrongFlag) {
        return (
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {icon}
          </div>
        );
      }
      return icon;
    }
```

*(Note: Keep `onDoubleClick` prop in `CellProps` — if Task 4 hasn't run yet, add `onDoubleClick?: (r: number, c: number) => void;` and wire `onDoubleClick={() => onDoubleClick?.(row, col)}` on the cell `<div>`.)*

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/Cell.test.tsx`
Expected: PASS (2 passed).

- [ ] **Step 5: Commit**

```bash
git add src/components/Cell.tsx src/components/Cell.test.tsx
git commit -m "fix: render wrong-flag overlay on unrevealed cells and preserve theme icon"
```

---

### Task 3: Fix `OptionsDialog` State Sync and `StatsDialog` Default Difficulty

**Files:**
- Modify: `src/App.tsx:268-280`
- Modify: `src/components/dialogs/StatsDialog.tsx:4-20`

- [ ] **Step 1: Update `StatsDialog.tsx` to accept `currentDifficulty`**

Update `src/components/dialogs/StatsDialog.tsx`:

```tsx
interface StatsDialogProps {
  stats: GameStatistics;
  currentDifficulty?: Difficulty;
  isOpen: boolean;
  onClose: () => void;
  onReset: () => void;
}

export const StatsDialog: React.FC<StatsDialogProps> = ({
  stats,
  currentDifficulty = 'expert',
  isOpen,
  onClose,
  onReset,
}) => {
  const [selectedDiff, setSelectedDiff] = useState<Difficulty>(currentDifficulty);

  if (!isOpen) return null;
```

- [ ] **Step 2: Conditionally mount `OptionsDialog` and `StatsDialog` in `App.tsx`**

In `src/App.tsx`, replace lines 268-280:

```tsx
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
```

This guarantees `OptionsDialog` always initializes from the latest `settings` (including changes via `F7`), discards unsaved edits on `Cancel`/`Esc`, and `StatsDialog` opens on the active difficulty.

- [ ] **Step 3: Run typecheck and lint**

Run: `npm run lint && npx tsc -b`
Expected: Exit code 0 with 0 errors/warnings.

- [ ] **Step 4: Commit**

```bash
git add src/App.tsx src/components/dialogs/StatsDialog.tsx
git commit -m "fix: sync OptionsDialog and StatsDialog state on open"
```

---

### Task 4: Fix `Board` Chording Behavior and Preserve `Cell` `React.memo`

**Files:**
- Modify: `src/App.tsx:128-186`
- Modify: `src/components/Board.tsx:1-94`
- Modify: `src/components/Cell.tsx:5-14,80-94`

- [ ] **Step 1: Stabilize cell handlers in `App.tsx`**

In `src/App.tsx`, wrap `handleCellClick`, `handleCellRightClick`, and `handleCellChord` in `useCallback` so `Board` and `Cell` receive stable function references (or use refs/dependencies cleanly):

```tsx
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
```

- [ ] **Step 2: Fix `Board.tsx` chording triggers and stable callbacks**

Update `src/components/Board.tsx`:

```tsx
import React, { useState, useRef, useCallback } from 'react';
import type { CellState, GameTheme } from '../types/minesweeper';
import { Cell } from './Cell';
import { getAdjacentCoords } from '../utils/minesweeperLogic';

interface BoardProps {
  board: CellState[][];
  theme: GameTheme;
  onCellClick: (row: number, col: number) => void;
  onCellRightClick: (row: number, col: number) => void;
  onCellChord: (row: number, col: number) => void;
}

export const Board: React.FC<BoardProps> = ({
  board,
  theme,
  onCellClick,
  onCellRightClick,
  onCellChord,
}) => {
  const rows = board.length;
  const cols = board[0]?.length || 0;

  const [pressedCoords, setPressedCoords] = useState<Set<string>>(new Set());
  const chordButtonsRef = useRef<boolean>(false);
  const suppressNextClickRef = useRef<boolean>(false);

  const handleMouseDown = useCallback((e: React.MouseEvent, row: number, col: number) => {
    const isBothButtons = e.buttons === 3;
    const isMiddleButton = e.button === 1;
    if (isBothButtons) {
      chordButtonsRef.current = true;
    }

    if (isMiddleButton || isBothButtons) {
      const adjacent = getAdjacentCoords(row, col, rows, cols);
      const newPressed = new Set<string>();
      for (const [ar, ac] of adjacent) {
        if (!board[ar][ac].isRevealed && !board[ar][ac].isFlagged) {
          newPressed.add(`${ar},${ac}`);
        }
      }
      setPressedCoords(newPressed);
    }
  }, [board, cols, rows]);

  const handleMouseUp = useCallback((e: React.MouseEvent, row: number, col: number) => {
    if (e.button === 1 || chordButtonsRef.current) {
      if (chordButtonsRef.current && e.button === 0) {
        suppressNextClickRef.current = true;
      }
      chordButtonsRef.current = false;
      onCellChord(row, col);
    }

    setPressedCoords(new Set());
  }, [onCellChord]);

  const handleLeftClick = useCallback((row: number, col: number) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    onCellClick(row, col);
  }, [onCellClick]);

  const handleDoubleClick = useCallback((row: number, col: number) => {
    onCellChord(row, col);
  }, [onCellChord]);

  const handleRightClick = useCallback((e: React.MouseEvent, row: number, col: number) => {
    e.preventDefault();
    onCellRightClick(row, col);
  }, [onCellRightClick]);

  return (
    <div className={`board-bezel theme-${theme}`}>
      <div
        className="board-grid"
        style={{
          gridTemplateColumns: `repeat(${cols}, var(--cell-size))`,
          gridTemplateRows: `repeat(${rows}, var(--cell-size))`,
        }}
        onMouseLeave={() => {
          chordButtonsRef.current = false;
          setPressedCoords(new Set());
        }}
      >
        {board.map((rowArr, r) =>
          rowArr.map((cell, c) => (
            <Cell
              key={`${r}-${c}`}
              cell={cell}
              theme={theme}
              isPressed={pressedCoords.has(`${r},${c}`)}
              onLeftClick={handleLeftClick}
              onRightClick={handleRightClick}
              onMouseDown={handleMouseDown}
              onMouseUp={handleMouseUp}
              onDoubleClick={handleDoubleClick}
            />
          ))
        )}
      </div>
    </div>
  );
};
```

- [ ] **Step 3: Clean up `onMouseEnter` in `Cell.tsx`**

Update `src/components/Cell.tsx` to remove `onMouseEnter` and require `onDoubleClick: (r: number, c: number) => void;`.

- [ ] **Step 4: Run tests and lint**

Run: `npm run lint && npx vitest run`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/components/Board.tsx src/components/Cell.tsx
git commit -m "fix: refine chording mouse triggers and preserve Cell React.memo"
```

---

### Task 5: Improve `minesweeperLogic.ts`, `storage.ts`, `audio.ts` and Expand Unit Tests

**Files:**
- Modify: `src/utils/minesweeperLogic.ts:135-184`
- Modify: `src/utils/storage.ts:52-102`
- Modify: `src/utils/audio.ts:14-16`
- Modify: `src/utils/minesweeperLogic.test.ts:44-151`
- Create: `src/utils/storage.test.ts`

- [ ] **Step 1: Write failing / expanded tests in `minesweeperLogic.test.ts` and `storage.test.ts`**

Update `'correctly calculates neighbor mine counts'` in `src/utils/minesweeperLogic.test.ts` and add `chordCell` mine-hit & `revealCell` guard tests:

```ts
  it('correctly calculates neighbor mine counts after populateMines', () => {
    const empty = createEmptyBoard(3, 3);
    const populated = populateMines(empty, 3, 3, 1, 2, 2);

    let mineCount = 0;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (populated[r][c].isMine) {
          mineCount++;
          continue;
        }
        let expected = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < 3 && nc >= 0 && nc < 3 && populated[nr][nc].isMine) {
              expected++;
            }
          }
        }
        expect(populated[r][c].neighborMines).toBe(expected);
      }
    }
    expect(mineCount).toBe(1);
    expect(populated[2][2].isMine).toBe(false);
  });

  it('ignores revealCell on flagged or already revealed cells', () => {
    const board = createEmptyBoard(3, 3);
    board[0][0].isFlagged = true;
    board[1][1].isRevealed = true;

    expect(revealCell(board, 0, 0).revealedCount).toBe(0);
    expect(revealCell(board, 1, 1).revealedCount).toBe(0);
  });

  it('triggers explosion and marks wrong flags when chording with an incorrect flag', () => {
    const board = createEmptyBoard(3, 3);
    board[0][0].isMine = true;
    board[0][1].isFlagged = true; // wrong flag
    board[1][1].neighborMines = 1;
    board[1][1].isRevealed = true;

    const result = chordCell(board, 1, 1);
    expect(result.hitMine).toBe(true);
    expect(result.gameOver).toBe(true);
    expect(result.newBoard[0][0].isExploded).toBe(true);
    expect(result.newBoard[0][1].isWrongFlag).toBe(true);
  });
```

Create `src/utils/storage.test.ts`:

```ts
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
```

- [ ] **Step 2: Run `storage.test.ts` to verify failure on `DEFAULT_STATS` mutation**

Run: `npx vitest run src/utils/storage.test.ts`
Expected: FAIL on `'returns fresh stats object on resetStats without mutating DEFAULT_STATS'`.

- [ ] **Step 3: Apply improvements to `minesweeperLogic.ts`, `storage.ts`, and `audio.ts`**

In `src/utils/minesweeperLogic.ts`:
- Replace `queue.shift()!` with index pointer:
```ts
  let head = 0;
  while (head < queue.length) {
    const [r, c] = queue[head++];
```
- Clear `isQuestion = false` when auto-flagging on win and revealing mines on loss:
```ts
        if (cell.isMine) {
          if (!cell.isFlagged) {
            cell.isRevealed = true;
            cell.isQuestion = false;
          }
        }
```
and on win:
```ts
        if (board[r][c].isMine) {
          board[r][c].isFlagged = true;
          board[r][c].isQuestion = false;
        }
```

In `src/utils/storage.ts`:
- Update `createDefaultStats()` helper, `loadStats()`, and `resetStats()`:
```ts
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

export function resetStats(): GameStatistics {
  const fresh = createDefaultStats();
  saveStats(fresh);
  return fresh;
}
```

In `src/utils/audio.ts`:
```ts
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
```

- [ ] **Step 4: Run all tests**

Run: `npx vitest run`
Expected: PASS across all test files.

- [ ] **Step 5: Commit**

```bash
git add src/utils/minesweeperLogic.ts src/utils/minesweeperLogic.test.ts src/utils/storage.ts src/utils/storage.test.ts src/utils/audio.ts
git commit -m "fix: harden logic, storage merging, audio resume, and expand tests"
```

---

### Task 6: Clean Up Unused Vite Template Files and Run Full Verification

**Files:**
- Delete: `src/App.css`, `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg`, `public/icons.svg`

- [ ] **Step 1: Verify zero references in source**

Run: `rg -n "App\.css|hero\.png|react\.svg|vite\.svg|icons\.svg" src index.html`
Expected: No matches.

- [ ] **Step 2: Remove unused template files**

```bash
git rm src/App.css src/assets/hero.png src/assets/react.svg src/assets/vite.svg public/icons.svg
```

- [ ] **Step 3: Run full test, lint, and production build**

Run: `npm test && npm run lint && npm run build`
Expected: All unit tests pass, 0 oxlint warnings/errors, `vite build` succeeds cleanly.

- [ ] **Step 4: Commit**

```bash
git commit -m "chore: remove unused Vite template assets"
```
