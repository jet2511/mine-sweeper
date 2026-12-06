import type { CellState } from '../types/minesweeper';

export function createEmptyBoard(rows: number, cols: number): CellState[][] {
  const board: CellState[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: CellState[] = [];
    for (let c = 0; c < cols; c++) {
      row.push({
        row: r,
        col: c,
        isMine: false,
        isRevealed: false,
        isFlagged: false,
        isQuestion: false,
        neighborMines: 0,
      });
    }
    board.push(row);
  }
  return board;
}

export function getAdjacentCoords(row: number, col: number, maxRows: number, maxCols: number): [number, number][] {
  const coords: [number, number][] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < maxRows && nc >= 0 && nc < maxCols) {
        coords.push([nr, nc]);
      }
    }
  }
  return coords;
}

export function populateMines(
  initialBoard: CellState[][],
  rows: number,
  cols: number,
  mines: number,
  safeRow: number,
  safeCol: number
): CellState[][] {
  // Clone board
  const board: CellState[][] = initialBoard.map((row) => row.map((cell) => ({ ...cell })));

  // Build a set of forbidden coordinates (safe cell + 8 neighbors for opening)
  const forbidden = new Set<string>();
  const totalCells = rows * cols;
  const safeAdjacent = getAdjacentCoords(safeRow, safeCol, rows, cols);

  // If board has enough room, keep safeRow/safeCol AND its neighbors free of mines
  if (totalCells - (safeAdjacent.length + 1) >= mines) {
    forbidden.add(`${safeRow},${safeCol}`);
    for (const [ar, ac] of safeAdjacent) {
      forbidden.add(`${ar},${ac}`);
    }
  } else {
    // Only safe cell itself is guaranteed safe
    forbidden.add(`${safeRow},${safeCol}`);
  }

  // Collect all available coordinates
  const availableCoords: [number, number][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!forbidden.has(`${r},${c}`)) {
        availableCoords.push([r, c]);
      }
    }
  }

  // Shuffle available coordinates (Fisher-Yates)
  for (let i = availableCoords.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [availableCoords[i], availableCoords[j]] = [availableCoords[j], availableCoords[i]];
  }

  // Place mines
  const minesToPlace = Math.min(mines, availableCoords.length);
  for (let i = 0; i < minesToPlace; i++) {
    const [r, c] = availableCoords[i];
    board[r][c].isMine = true;
  }

  // Calculate neighbor counts
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c].isMine) continue;
      let count = 0;
      for (const [nr, nc] of getAdjacentCoords(r, c, rows, cols)) {
        if (board[nr][nc].isMine) {
          count++;
        }
      }
      board[r][c].neighborMines = count;
    }
  }

  return board;
}

export interface RevealResult {
  newBoard: CellState[][];
  gameOver: boolean;
  gameWon: boolean;
  hitMine: boolean;
  revealedCount: number;
}

export function revealCell(
  currentBoard: CellState[][],
  startRow: number,
  startCol: number
): RevealResult {
  const rows = currentBoard.length;
  const cols = currentBoard[0].length;
  const board = currentBoard.map((row) => row.map((cell) => ({ ...cell })));
  const target = board[startRow][startCol];

  if (target.isRevealed || target.isFlagged) {
    return { newBoard: board, gameOver: false, gameWon: false, hitMine: false, revealedCount: 0 };
  }

  // Stepped on a mine!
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

    return { newBoard: board, gameOver: true, gameWon: false, hitMine: true, revealedCount: 1 };
  }

  // Flood fill reveal for safe cells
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

  // Check victory condition: all non-mine cells are revealed
  const isWon = checkVictory(board);
  if (isWon) {
    // Auto flag remaining mines
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (board[r][c].isMine) {
          board[r][c].isFlagged = true;
          board[r][c].isQuestion = false;
        }
      }
    }
  }

  return {
    newBoard: board,
    gameOver: isWon,
    gameWon: isWon,
    hitMine: false,
    revealedCount,
  };
}

export function checkVictory(board: CellState[][]): boolean {
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[0].length; c++) {
      const cell = board[r][c];
      if (!cell.isMine && !cell.isRevealed) {
        return false;
      }
    }
  }
  return true;
}

export function toggleCellFlag(
  currentBoard: CellState[][],
  row: number,
  col: number,
  allowQuestion: boolean
): CellState[][] {
  const board = currentBoard.map((r) => r.map((c) => ({ ...c })));
  const cell = board[row][col];

  if (cell.isRevealed) return board;

  if (!cell.isFlagged && !cell.isQuestion) {
    cell.isFlagged = true;
  } else if (cell.isFlagged) {
    cell.isFlagged = false;
    if (allowQuestion) {
      cell.isQuestion = true;
    }
  } else if (cell.isQuestion) {
    cell.isQuestion = false;
  }

  return board;
}

export function chordCell(
  currentBoard: CellState[][],
  row: number,
  col: number
): RevealResult {
  const rows = currentBoard.length;
  const cols = currentBoard[0].length;
  const target = currentBoard[row][col];

  if (!target.isRevealed || target.neighborMines === 0) {
    return { newBoard: currentBoard, gameOver: false, gameWon: false, hitMine: false, revealedCount: 0 };
  }

  const adjacent = getAdjacentCoords(row, col, rows, cols);
  let flagCount = 0;
  for (const [ar, ac] of adjacent) {
    if (currentBoard[ar][ac].isFlagged) {
      flagCount++;
    }
  }

  // Only chord if adjacent flags equal the number
  if (flagCount !== target.neighborMines) {
    return { newBoard: currentBoard, gameOver: false, gameWon: false, hitMine: false, revealedCount: 0 };
  }

  let board = currentBoard.map((r) => r.map((c) => ({ ...c })));
  let hitMine = false;
  let totalRevealed = 0;

  // Reveal all unflagged neighbors
  for (const [ar, ac] of adjacent) {
    const neighbor = board[ar][ac];
    if (!neighbor.isRevealed && !neighbor.isFlagged) {
      const result = revealCell(board, ar, ac);
      board = result.newBoard;
      totalRevealed += result.revealedCount;
      if (result.hitMine) {
        hitMine = true;
        return {
          newBoard: board,
          gameOver: true,
          gameWon: false,
          hitMine: true,
          revealedCount: totalRevealed,
        };
      }
    }
  }

  const isWon = checkVictory(board);
  return {
    newBoard: board,
    gameOver: isWon,
    gameWon: isWon,
    hitMine,
    revealedCount: totalRevealed,
  };
}

export function countRemainingMines(board: CellState[][], totalMines: number): number {
  let flagged = 0;
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[0].length; c++) {
      if (board[r][c].isFlagged) {
        flagged++;
      }
    }
  }
  return totalMines - flagged;
}
