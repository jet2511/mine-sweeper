import React, { useState } from 'react';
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

  // Track pressed cells for chording visual effect
  const [pressedCoords, setPressedCoords] = useState<Set<string>>(new Set());
  const [activeMouseButtons, setActiveMouseButtons] = useState<number>(0);

  const handleMouseDown = (e: React.MouseEvent, row: number, col: number) => {
    setActiveMouseButtons(e.buttons);
    const cell = board[row][col];

    // Middle click or Left+Right click or Left click on revealed cell
    if (e.button === 1 || (e.buttons === 3) || (cell.isRevealed && cell.neighborMines > 0 && e.button === 0)) {
      const adjacent = getAdjacentCoords(row, col, rows, cols);
      const newPressed = new Set<string>();
      for (const [ar, ac] of adjacent) {
        if (!board[ar][ac].isRevealed && !board[ar][ac].isFlagged) {
          newPressed.add(`${ar},${ac}`);
        }
      }
      setPressedCoords(newPressed);
    }
  };

  const handleMouseUp = (e: React.MouseEvent, row: number, col: number) => {
    const cell = board[row][col];

    // If middle click or chorded
    if (e.button === 1 || activeMouseButtons === 3 || (cell.isRevealed && cell.neighborMines > 0 && e.button === 0)) {
      onCellChord(row, col);
    }

    setPressedCoords(new Set());
    setActiveMouseButtons(0);
  };

  const handleMouseEnter = (_row: number, _col: number) => {
    // If dragging with mouse down
  };

  const handleRightClick = (e: React.MouseEvent, row: number, col: number) => {
    e.preventDefault();
    onCellRightClick(row, col);
  };

  return (
    <div className={`board-bezel theme-${theme}`}>
      <div
        className="board-grid"
        style={{
          gridTemplateColumns: `repeat(${cols}, var(--cell-size))`,
          gridTemplateRows: `repeat(${rows}, var(--cell-size))`,
        }}
        onMouseLeave={() => setPressedCoords(new Set())}
      >
        {board.map((rowArr, r) =>
          rowArr.map((cell, c) => (
            <Cell
              key={`${r}-${c}`}
              cell={cell}
              theme={theme}
              isPressed={pressedCoords.has(`${r},${c}`)}
              onLeftClick={(row, col) => onCellClick(row, col)}
              onRightClick={handleRightClick}
              onMouseDown={handleMouseDown}
              onMouseUp={handleMouseUp}
              onMouseEnter={handleMouseEnter}
            />
          ))
        )}
      </div>
    </div>
  );
};
