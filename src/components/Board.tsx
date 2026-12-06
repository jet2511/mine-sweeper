import React, { useState, useRef, useCallback, useEffect } from 'react';
import type { CellState, GameTheme, GameStatus } from '../types/minesweeper';
import { Cell } from './Cell';
import { getAdjacentCoords } from '../utils/minesweeperLogic';

interface BoardProps {
  board: CellState[][];
  theme: GameTheme;
  gameStatus?: GameStatus;
  onCellClick: (row: number, col: number) => void;
  onCellRightClick: (row: number, col: number) => void;
  onCellChord: (row: number, col: number) => void;
}

export const Board: React.FC<BoardProps> = ({
  board,
  theme,
  gameStatus,
  onCellClick,
  onCellRightClick,
  onCellChord,
}) => {
  const rows = board.length;
  const cols = board[0]?.length || 0;

  const [pressedCoords, setPressedCoords] = useState<Set<string>>(new Set());
  const boardRef = useRef(board);
  useEffect(() => {
    boardRef.current = board;
  }, [board]);
  const chordButtonsRef = useRef<boolean>(false);
  const suppressNextClickRef = useRef<boolean>(false);
  const suppressNextContextMenuRef = useRef<boolean>(false);

  const handleMouseDown = useCallback((e: React.MouseEvent, row: number, col: number) => {
    const isBothButtons = e.buttons === 3;
    const isMiddleButton = e.button === 1;
    if (isBothButtons) {
      chordButtonsRef.current = true;
      suppressNextClickRef.current = true;
      suppressNextContextMenuRef.current = true;
    }

    if (isMiddleButton || isBothButtons) {
      const currentBoard = boardRef.current;
      const adjacent = getAdjacentCoords(row, col, rows, cols);
      const newPressed = new Set<string>();
      for (const [ar, ac] of adjacent) {
        if (!currentBoard[ar][ac].isRevealed && !currentBoard[ar][ac].isFlagged) {
          newPressed.add(`${ar},${ac}`);
        }
      }
      setPressedCoords(newPressed);
    }
  }, [cols, rows]);

  const handleMouseUp = useCallback((e: React.MouseEvent, row: number, col: number) => {
    if (e.button === 1 || chordButtonsRef.current) {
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
    if (suppressNextContextMenuRef.current) {
      suppressNextContextMenuRef.current = false;
      return;
    }
    onCellRightClick(row, col);
  }, [onCellRightClick]);

  return (
    <div className={`board-bezel theme-${theme} ${gameStatus === 'won' ? 'board-won' : ''}`}>
      <div
        className="board-grid"
        style={{
          gridTemplateColumns: `repeat(${cols}, var(--cell-size))`,
          gridTemplateRows: `repeat(${rows}, var(--cell-size))`,
        }}
        onMouseLeave={() => {
          chordButtonsRef.current = false;
          suppressNextClickRef.current = false;
          suppressNextContextMenuRef.current = false;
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
