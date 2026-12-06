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
      />
    );

    expect(html).toContain('wrong-flag');
    expect(html).toContain('#38bdf8');
  });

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
});
