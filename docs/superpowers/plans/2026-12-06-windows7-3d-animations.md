# Windows 7 Desktop 3D & Animations Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add authentic Windows 7 desktop 3D depth and GPU-accelerated animations (subtle 3D window perspective tilt, 3D beveled gel tiles, flood-fill stagger wave, flag drop-in bounce, mine explosion shake/shockwave/cascade, and win shimmer wave), gated by `settings.animationsEnabled` and `prefers-reduced-motion`.

**Architecture:** Compute per-cell stagger delays (`revealDelayMs`) purely inside `minesweeperLogic.ts` during flood-fill and mine-hit cascades so `Cell.tsx` remains stateless and `React.memo`-friendly. Drive the 3D window perspective tilt via DOM CSS variables (`--tilt-x`, `--tilt-y`) in `AeroWindow.tsx` without triggering React re-renders on `mousemove`. Implement all visual transitions and keyframes in `minesweeper.css` with a `.no-animations` class and `@media (prefers-reduced-motion: reduce)` override.

**Tech Stack:** React 19, TypeScript, CSS 3D Transforms & Keyframes, Vitest 5, oxlint.

---

### File Structure

| File | Responsibility / Change |
|------|------------------------|
| `src/types/minesweeper.ts` | Add optional `revealDelayMs?: number` to `CellState` |
| `src/utils/minesweeperLogic.ts` | Compute distance-based `revealDelayMs` in `revealCell` for flood-fill wave and mine-hit cascade |
| `src/utils/minesweeperLogic.test.ts` | Unit tests verifying `revealDelayMs` increases with distance on flood-fill and mine explosion |
| `src/components/AeroWindow.tsx` | Add `animationsEnabled`, `isModalOpen`, `gameStatus` props; apply subtle CSS-variable 3D tilt on mouse move and `window-shake` on loss |
| `src/components/Board.tsx` | Accept `gameStatus` and pass `board-won` class when `gameStatus === 'won'` |
| `src/components/Cell.tsx` | Pass `--reveal-delay` and `--win-delay` CSS variables and `flag-drop` / `question-drop` animation classes |
| `src/components/Cell.test.tsx` | SSR test verifying `--reveal-delay` inline style on revealed cells |
| `src/App.tsx` | Pass `animationsEnabled`, `isModalOpen`, `gameStatus` to `AeroWindow` / `Board`, and toggle `.no-animations` on `.desktop-container` |
| `src/styles/minesweeper.css` | Add 3D perspective, bevel depth, `cellReveal3D`, `flagDropBounce`, `windowShake`, `shockwavePulse`, `winShimmer`, and reduced-motion rules |

---

### Task 1: Add `revealDelayMs` Stagger Calculation to `minesweeperLogic.ts`

**Files:**
- Modify: `src/types/minesweeper.ts:5-15`
- Modify: `src/utils/minesweeperLogic.ts:128-174`
- Modify: `src/utils/minesweeperLogic.test.ts`

- [ ] **Step 1: Write failing tests for stagger delays**

Add to `src/utils/minesweeperLogic.test.ts`:

```ts
  it('assigns increasing revealDelayMs by distance during flood-fill', () => {
    const board = createEmptyBoard(5, 5);
    board[4][4].isMine = true;
    board[3][3].neighborMines = 1;
    board[3][4].neighborMines = 1;
    board[4][3].neighborMines = 1;

    const res = revealCell(board, 0, 0);
    expect(res.newBoard[0][0].revealDelayMs).toBe(0);
    expect(res.newBoard[1][1].revealDelayMs).toBeGreaterThan(0);
    expect(res.newBoard[3][3].revealDelayMs!).toBeGreaterThan(res.newBoard[1][1].revealDelayMs!);
  });

  it('assigns mine cascade revealDelayMs from exploded mine on loss', () => {
    const board = createEmptyBoard(5, 5);
    board[0][0].isMine = true;
    board[4][4].isMine = true;

    const res = revealCell(board, 0, 0);
    expect(res.hitMine).toBe(true);
    expect(res.newBoard[0][0].revealDelayMs).toBe(0);
    expect(res.newBoard[4][4].revealDelayMs).toBeGreaterThan(0);
  });
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/utils/minesweeperLogic.test.ts --pool=forks`
Expected: FAIL because `revealDelayMs` is `undefined`.

- [ ] **Step 3: Add `revealDelayMs` to `CellState` and compute it in `revealCell`**

In `src/types/minesweeper.ts`:

```ts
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
```

In `src/utils/minesweeperLogic.ts` inside `revealCell`:
- On mine hit:
```ts
  if (target.isMine) {
    target.isRevealed = true;
    target.isExploded = true;
    target.revealDelayMs = 0;

    // Reveal all mines and mark wrong flags
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = board[r][c];
        if (cell.isMine) {
          if (!cell.isFlagged) {
            cell.isRevealed = true;
            cell.isQuestion = false;
            if (!(r === startRow && c === startCol)) {
              cell.revealDelayMs = Math.min(650, Math.round(Math.hypot(r - startRow, c - startCol) * 45));
            }
          }
        } else if (cell.isFlagged) {
          cell.isWrongFlag = true;
        }
      }
    }
```
- On safe flood-fill:
```ts
  const queue: [number, number][] = [[startRow, startCol]];
  target.isRevealed = true;
  target.isQuestion = false;
  target.revealDelayMs = 0;
  let revealedCount = 1;

  let head = 0;
  while (head < queue.length) {
    const [r, c] = queue[head++];
    const cell = board[r][c];

    // If this cell has 0 neighbor mines, cascade to all unrevealed unflagged neighbors
    if (cell.neighborMines === 0) {
      for (const [nr, nc] of getAdjacentCoords(r, c, rows, cols)) {
        const neighbor = board[nr][nc];
        if (!neighbor.isRevealed && !neighbor.isFlagged && !neighbor.isMine) {
          neighbor.isRevealed = true;
          neighbor.isQuestion = false;
          neighbor.revealDelayMs = Math.min(420, Math.round(Math.hypot(nr - startRow, nc - startCol) * 28));
          revealedCount++;
          if (neighbor.neighborMines === 0) {
            queue.push([nr, nc]);
          }
        }
      }
    }
  }
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/utils/minesweeperLogic.test.ts --pool=forks`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/types/minesweeper.ts src/utils/minesweeperLogic.ts src/utils/minesweeperLogic.test.ts
git commit -m "feat: compute distance-based revealDelayMs for flood-fill and mine cascade"
```

---

### Task 2: Add 3D Tilt & Shake to `AeroWindow.tsx` and Wire Props in `App.tsx`

**Files:**
- Modify: `src/components/AeroWindow.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Update `AeroWindow.tsx` with `animationsEnabled`, `isModalOpen`, `gameStatus`, and CSS-variable 3D tilt**

Update `AeroWindowProps` and component in `src/components/AeroWindow.tsx`:

```tsx
import React, { useState, useRef, useEffect } from 'react';
import { MineIcon } from './icons/Icons';
import { MenuBar } from './MenuBar';
import type { GameStatus } from '../types/minesweeper';

interface AeroWindowProps {
  children: React.ReactNode;
  animationsEnabled: boolean;
  isModalOpen: boolean;
  gameStatus: GameStatus;
  onNewGame: () => void;
  onOpenOptions: () => void;
  onOpenStats: () => void;
  onToggleTheme: () => void;
  onOpenHelp: () => void;
  onOpenAbout: () => void;
}
```

Inside `AeroWindow`:
- Add `const windowRef = useRef<HTMLDivElement>(null);`
- Reset tilt when `!animationsEnabled || isMaximized || isMinimized || isModalOpen`:
```tsx
  useEffect(() => {
    const el = windowRef.current;
    if (!el) return;
    if (!animationsEnabled || isMaximized || isMinimized || isModalOpen) {
      el.style.setProperty('--tilt-x', '0deg');
      el.style.setProperty('--tilt-y', '0deg');
    }
  }, [animationsEnabled, isMaximized, isMinimized, isModalOpen]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!animationsEnabled || isMaximized || isMinimized || isModalOpen) return;
    const el = windowRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5; // -0.5..0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const tiltY = (nx * 4).toFixed(2); // max +-2deg
    const tiltX = (-ny * 4).toFixed(2);
    el.style.setProperty('--tilt-x', `${tiltX}deg`);
    el.style.setProperty('--tilt-y', `${tiltY}deg`);
  };

  const handleMouseLeave = () => {
    const el = windowRef.current;
    if (!el) return;
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
  };
```
- Attach `ref={windowRef}`, `onMouseMove={handleMouseMove}`, `onMouseLeave={handleMouseLeave}`, and class `gameStatus === 'lost' && animationsEnabled ? 'window-shake' : ''` to `.aero-window`.

- [ ] **Step 2: Update `App.tsx` to pass new props and `.no-animations` class**

In `src/App.tsx`:
```tsx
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
```

- [ ] **Step 3: Run lint & typecheck**

Run: `npm run lint && npx tsc -b`
Expected: May report `Board` missing `gameStatus` until Task 3, or update `BoardProps` in Task 3.

---

### Task 3: Update `Board.tsx` and `Cell.tsx` for Stagger Delays, Win Shimmer, and Flag Bounce

**Files:**
- Modify: `src/components/Board.tsx`
- Modify: `src/components/Cell.tsx`
- Modify: `src/components/Cell.test.tsx`

- [ ] **Step 1: Write failing test in `Cell.test.tsx`**

Add to `src/components/Cell.test.tsx`:

```tsx
  it('applies --reveal-delay style when revealed cell has revealDelayMs', () => {
    const revealedCell: CellState = {
      ...baseCell,
      isFlagged: false,
      isWrongFlag: false,
      isRevealed: true,
      neighborMines: 2,
      revealDelayMs: 84,
    };
    const html = renderToStaticMarkup(
      <Cell
        cell={revealedCell}
        theme="green-mine"
        onLeftClick={() => {}}
        onRightClick={() => {}}
        onMouseDown={() => {}}
        onMouseUp={() => {}}
      />
    );

    expect(html).toContain('--reveal-delay:84ms');
  });
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/Cell.test.tsx --pool=forks`
Expected: FAIL (`--reveal-delay:84ms` not in `html`).

- [ ] **Step 3: Update `Board.tsx` and `Cell.tsx`**

In `src/components/Board.tsx`:
- Add `gameStatus?: GameStatus;` to `BoardProps` and add `gameStatus === 'won' ? 'board-won' : ''` to `.board-bezel`.

In `src/components/Cell.tsx`:
- Pass `style` on `.cell-tile`:
```tsx
  const tileStyle = {
    '--reveal-delay': `${cell.revealDelayMs ?? 0}ms`,
    '--win-delay': `${(row + col) * 18}ms`,
  } as React.CSSProperties;
```
- Wrap flagged icon in `<span className="flag-drop">{icon}</span>` and question mark in `<span className="cell-question question-drop">?</span>`.

- [ ] **Step 4: Run all tests, lint, and build**

Run: `npx vitest run --pool=forks && npm run lint && npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/AeroWindow.tsx src/components/Board.tsx src/components/Cell.tsx src/components/Cell.test.tsx src/App.tsx
git commit -m "feat: wire 3D tilt, window shake, win shimmer, and cell stagger delays"
```

---

### Task 4: Add CSS 3D Depth, Keyframes, and Reduced-Motion Support in `minesweeper.css`

**Files:**
- Modify: `src/styles/minesweeper.css`

- [ ] **Step 1: Add 3D perspective, bevel depth, and keyframe animations to `src/styles/minesweeper.css`**

Add to `src/styles/minesweeper.css`:
- `.desktop-container { perspective: 1200px; }`
- `.aero-window`: `transform: rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg)); transform-style: preserve-3d; transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.15s ease;`
- `.aero-window.window-shake`: `animation: windowShake 0.45s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;`
- Enhanced 3D bevel on `.cell-tile.unrevealed` and pressed depth `transform: translateY(1px) scale(0.95);`
- `.cell-tile.revealed`: `animation: cellReveal3D 0.24s cubic-bezier(0.22, 1, 0.36, 1) var(--reveal-delay, 0ms) both;`
- `.flag-drop`, `.question-drop`: `animation: flagDropBounce 0.28s cubic-bezier(0.34, 1.56, 0.64, 1) both;`
- `.cell-tile.exploded::after`: shockwave ring `@keyframes shockwavePulse`
- `.board-won .cell-tile.revealed`: `animation: winShimmer 0.6s ease var(--win-delay, 0ms) 1;`
- `.no-animations *` and `@media (prefers-reduced-motion: reduce)` disabling all transitions/animations and resetting `--tilt-x`/`--tilt-y`.

- [ ] **Step 2: Run full test, lint, and build**

Run: `npx vitest run --pool=forks && npm run lint && npm run build`
Expected: All tests pass, 0 oxlint warnings/errors, `vite build` succeeds.

- [ ] **Step 3: Commit**

```bash
git add src/styles/minesweeper.css
git commit -m "feat: add 3D bevel depth, keyframe animations, and reduced-motion rules"
```
