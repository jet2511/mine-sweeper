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
