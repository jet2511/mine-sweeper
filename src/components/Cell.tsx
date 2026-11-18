import React from 'react';
import type { CellState, GameTheme } from '../types/minesweeper';
import { MineIcon, FlagIcon, FlowerIcon } from './icons/Icons';

interface CellProps {
  cell: CellState;
  theme: GameTheme;
  isPressed?: boolean;
  onLeftClick: (r: number, c: number) => void;
  onRightClick: (e: React.MouseEvent, r: number, c: number) => void;
  onMouseDown: (e: React.MouseEvent, r: number, c: number) => void;
  onMouseUp: (e: React.MouseEvent, r: number, c: number) => void;
  onMouseEnter: (r: number, c: number) => void;
}

export const Cell: React.FC<CellProps> = React.memo(({
  cell,
  theme,
  isPressed = false,
  onLeftClick,
  onRightClick,
  onMouseDown,
  onMouseUp,
  onMouseEnter,
}) => {
  const { row, col, isMine, isRevealed, isFlagged, isQuestion, isExploded, isWrongFlag, neighborMines } = cell;

  const getClassName = () => {
    const classes = ['cell-tile'];

    if (!isRevealed) {
      classes.push('unrevealed');
      if (isPressed) classes.push('pressed');
    } else {
      classes.push('revealed');
      if (isExploded) {
        classes.push('exploded');
      } else if (isWrongFlag) {
        classes.push('wrong-flag');
      } else if (neighborMines > 0 && !isMine) {
        classes.push(`num-${neighborMines}`);
      }
    }

    return classes.join(' ');
  };

  const renderContent = () => {
    // If flagged
    if (isFlagged) {
      if (isWrongFlag) {
        return (
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FlagIcon size={18} />
          </div>
        );
      }
      return theme === 'blue-flower' ? <FlowerIcon size={18} /> : <FlagIcon size={18} />;
    }

    // If question mark
    if (isQuestion && !isRevealed) {
      return <span className="cell-question">?</span>;
    }

    // If revealed
    if (isRevealed) {
      if (isMine) {
        return <MineIcon size={19} />;
      }
      if (neighborMines > 0) {
        return neighborMines;
      }
      return null;
    }

    return null;
  };

  return (
    <div
      className={getClassName()}
      onClick={() => onLeftClick(row, col)}
      onContextMenu={(e) => onRightClick(e, row, col)}
      onMouseDown={(e) => onMouseDown(e, row, col)}
      onMouseUp={(e) => onMouseUp(e, row, col)}
      onMouseEnter={() => onMouseEnter(row, col)}
      data-row={row}
      data-col={col}
    >
      {renderContent()}
    </div>
  );
});

Cell.displayName = 'Cell';
