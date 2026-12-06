import { describe, it, expect } from 'vitest';
import {
  createEmptyBoard,
  populateMines,
  revealCell,
  toggleCellFlag,
  chordCell,
  countRemainingMines,
  checkVictory,
} from './minesweeperLogic';

describe('Minesweeper Core Engine', () => {
  it('creates an empty board with correct dimensions', () => {
    const board = createEmptyBoard(16, 30);
    expect(board.length).toBe(16);
    expect(board[0].length).toBe(30);
    expect(board[0][0].isMine).toBe(false);
    expect(board[0][0].isRevealed).toBe(false);
    expect(board[0][0].isFlagged).toBe(false);
  });

  it('populates exact mine count and guarantees safe first click and safe 3x3 surrounding area', () => {
    const emptyBoard = createEmptyBoard(16, 30);
    const populated = populateMines(emptyBoard, 16, 30, 99, 5, 5);

    // Count mines
    let totalMines = 0;
    for (let r = 0; r < 16; r++) {
      for (let c = 0; c < 30; c++) {
        if (populated[r][c].isMine) totalMines++;
      }
    }
    expect(totalMines).toBe(99);

    // Check safe clicked cell and 3x3 surrounding
    expect(populated[5][5].isMine).toBe(false);
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        expect(populated[5 + dr][5 + dc].isMine).toBe(false);
      }
    }
  });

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

  it('cascades reveal on empty cell (flood fill)', () => {
    const board = createEmptyBoard(5, 5);
    // Put mine only at row 4, col 4
    board[4][4].isMine = true;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if (board[r][c].isMine) continue;
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5 && board[nr][nc].isMine) {
              count++;
            }
          }
        }
        board[r][c].neighborMines = count;
      }
    }

    // Revealing top-left (0,0) which is 0 should cascade to all connected 0s and numbers
    const res = revealCell(board, 0, 0);
    expect(res.gameWon).toBe(true);
    expect(res.gameOver).toBe(true);
    expect(res.newBoard[0][0].isRevealed).toBe(true);
    expect(res.revealedCount).toBe(24);
  });

  it('handles stepping on a mine: triggers explosion and reveals all mines', () => {
    const board = createEmptyBoard(3, 3);
    board[1][1].isMine = true;
    const res = revealCell(board, 1, 1);
    expect(res.gameOver).toBe(true);
    expect(res.hitMine).toBe(true);
    expect(res.newBoard[1][1].isExploded).toBe(true);
    expect(res.newBoard[1][1].isRevealed).toBe(true);
  });

  it('toggles flags and question marks correctly', () => {
    const board = createEmptyBoard(3, 3);
    // 1. None -> Flag
    const step1 = toggleCellFlag(board, 0, 0, true);
    expect(step1[0][0].isFlagged).toBe(true);
    expect(step1[0][0].isQuestion).toBe(false);

    // 2. Flag -> Question
    const step2 = toggleCellFlag(step1, 0, 0, true);
    expect(step2[0][0].isFlagged).toBe(false);
    expect(step2[0][0].isQuestion).toBe(true);

    // 3. Question -> None
    const step3 = toggleCellFlag(step2, 0, 0, true);
    expect(step3[0][0].isFlagged).toBe(false);
    expect(step3[0][0].isQuestion).toBe(false);
  });

  it('accurately detects victory when all non-mine cells are revealed', () => {
    const board = createEmptyBoard(2, 2);
    board[1][1].isMine = true;
    board[0][0].neighborMines = 1;
    board[0][1].neighborMines = 1;
    board[1][0].neighborMines = 1;

    expect(checkVictory(board)).toBe(false);

    board[0][0].isRevealed = true;
    board[0][1].isRevealed = true;
    board[1][0].isRevealed = true;

    expect(checkVictory(board)).toBe(true);
  });

  it('counts remaining mines accurately against placed flags', () => {
    const board = createEmptyBoard(4, 4);
    board[0][0].isFlagged = true;
    board[0][1].isFlagged = true;

    expect(countRemainingMines(board, 10)).toBe(8);
  });

  it('chords correctly when adjacent flag count matches cell number', () => {
    const board = createEmptyBoard(3, 3);
    board[0][0].isMine = true;
    board[1][1].neighborMines = 1;
    board[1][1].isRevealed = true;
    board[0][0].isFlagged = true;

    // Chord on (1,1)
    const result = chordCell(board, 1, 1);
    expect(result.hitMine).toBe(false);
    expect(result.revealedCount).toBeGreaterThan(0);
    // (0,1) and others should be revealed
    expect(result.newBoard[0][1].isRevealed).toBe(true);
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

  it('keeps only the clicked cell safe when dense board cannot keep 3x3 safe', () => {
    const empty = createEmptyBoard(3, 3);
    const populated = populateMines(empty, 3, 3, 8, 1, 1);

    let mines = 0;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (populated[r][c].isMine) mines++;
      }
    }
    expect(mines).toBe(8);
    expect(populated[1][1].isMine).toBe(false);
  });

  it('skips question mark state when allowQuestion is false', () => {
    const board = createEmptyBoard(2, 2);
    const flagged = toggleCellFlag(board, 0, 0, false);
    expect(flagged[0][0].isFlagged).toBe(true);
    expect(flagged[0][0].isQuestion).toBe(false);

    const unflagged = toggleCellFlag(flagged, 0, 0, false);
    expect(unflagged[0][0].isFlagged).toBe(false);
    expect(unflagged[0][0].isQuestion).toBe(false);
  });

  it('does not chord when flag count does not match neighborMines and wins when chording finishes board', () => {
    const board = createEmptyBoard(2, 2);
    board[0][0].isMine = true;
    board[0][1].neighborMines = 1;
    board[1][0].neighborMines = 1;
    board[1][1].neighborMines = 1;
    board[1][1].isRevealed = true;

    const noChord = chordCell(board, 1, 1);
    expect(noChord.revealedCount).toBe(0);

    board[0][0].isFlagged = true;
    const wonChord = chordCell(board, 1, 1);
    expect(wonChord.gameWon).toBe(true);
    expect(wonChord.gameOver).toBe(true);
    expect(wonChord.newBoard[0][1].isRevealed).toBe(true);
    expect(wonChord.newBoard[1][0].isRevealed).toBe(true);
  });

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

  it('computes revealDelayMs when chordCell triggers a flood-fill', () => {
    const board = createEmptyBoard(4, 4);
    board[0][0].isMine = true;
    board[0][0].isFlagged = true;
    board[0][1].neighborMines = 1;
    board[1][0].neighborMines = 1;
    board[1][1].neighborMines = 1;
    board[1][1].isRevealed = true;

    const res = chordCell(board, 1, 1);
    expect(res.hitMine).toBe(false);
    expect(res.newBoard[0][1].isRevealed).toBe(true);
    expect(res.newBoard[0][1].revealDelayMs).toBe(0);
    expect(res.newBoard[2][2].isRevealed).toBe(true);
    expect(res.newBoard[2][2].revealDelayMs).toBeGreaterThan(0);
    expect(res.newBoard[3][3].revealDelayMs!).toBeGreaterThan(res.newBoard[2][2].revealDelayMs!);
  });
});
