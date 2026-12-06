import React, { useState } from 'react';
import type { GameStatistics, Difficulty } from '../../types/minesweeper';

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

  const currentStat = stats[selectedDiff] || {
    played: 0,
    won: 0,
    bestTime: null,
    currentStreak: 0,
    bestStreak: 0,
  };

  const winPercentage = currentStat.played > 0
    ? Math.round((currentStat.won / currentStat.played) * 100)
    : 0;

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div className="aero-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <span>Minesweeper Statistics</span>
          <button className="win-btn close" onClick={onClose}>✕</button>
        </div>

        <div className="dialog-content">
          <div style={{ marginBottom: 14 }}>
            <label style={{ marginRight: 8, fontWeight: 600 }}>Game Difficulty:</label>
            <select
              value={selectedDiff}
              onChange={(e) => setSelectedDiff(e.target.value as Difficulty)}
              style={{ padding: '3px 8px', borderRadius: 3, border: '1px solid #7da2ce' }}
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="expert">Advanced / Expert</option>
              <option value="custom">Custom</option>
            </select>
          </div>

          <div style={{ background: '#ffffff', border: '1px solid #c5d7e8', borderRadius: 4, padding: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 16px' }}>
              <div>
                <span style={{ color: '#555' }}>Games played:</span>
                <strong style={{ float: 'right' }}>{currentStat.played}</strong>
              </div>
              <div>
                <span style={{ color: '#555' }}>Games won:</span>
                <strong style={{ float: 'right' }}>{currentStat.won}</strong>
              </div>
              <div>
                <span style={{ color: '#555' }}>Win percentage:</span>
                <strong style={{ float: 'right' }}>{winPercentage}%</strong>
              </div>
              <div>
                <span style={{ color: '#555' }}>Best time:</span>
                <strong style={{ float: 'right' }}>
                  {currentStat.bestTime !== null ? `${currentStat.bestTime}s` : '—'}
                </strong>
              </div>
              <div>
                <span style={{ color: '#555' }}>Current streak:</span>
                <strong style={{ float: 'right' }}>{currentStat.currentStreak}</strong>
              </div>
              <div>
                <span style={{ color: '#555' }}>Best winning streak:</span>
                <strong style={{ float: 'right' }}>{currentStat.bestStreak}</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="dialog-footer">
          <button
            className="aero-btn"
            style={{ marginRight: 'auto' }}
            onClick={() => {
              if (window.confirm('Do you want to reset all statistics?')) {
                onReset();
              }
            }}
          >
            Reset
          </button>
          <button className="aero-btn primary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};
