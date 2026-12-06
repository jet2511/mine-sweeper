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

  const isWon = status === 'won';

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div className="aero-dialog" style={{ maxWidth: 380 }} onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <span>{isWon ? 'Game Won!' : 'Game Over'}</span>
          <button className="win-btn close" onClick={onClose}>✕</button>
        </div>

        <div className="dialog-content" style={{ textAlign: 'center', padding: '24px 20px' }}>
          <div style={{ marginBottom: 12 }}>
            {isWon ? (
              <div style={{ fontSize: 42, animation: 'bounce 0.6s ease' }}>🏆</div>
            ) : (
              <MineIcon size={52} />
            )}
          </div>

          <h2 style={{ margin: '0 0 8px 0', color: isWon ? '#15803d' : '#b91c1c', fontSize: 20 }}>
            {isWon ? 'Congratulations! You Won!' : 'Sorry, you stepped on a mine!'}
          </h2>

          <p style={{ margin: '0 0 16px 0', color: '#475569', fontSize: 13 }}>
            {isWon
              ? `You cleared the minefield in ${timeSeconds} second${timeSeconds === 1 ? '' : 's'}!`
              : 'Better luck on your next sweep!'}
          </p>
        </div>

        <div className="dialog-footer">
          <button className="aero-btn primary" onClick={onPlayAgain}>Play Again</button>
          <button className="aero-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};
