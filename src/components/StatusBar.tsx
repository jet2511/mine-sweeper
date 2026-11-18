import React from 'react';
import { StopwatchIcon, MineIcon, FlowerIcon } from './icons/Icons';
import type { GameTheme } from '../types/minesweeper';

interface StatusBarProps {
  timeSeconds: number;
  remainingMines: number;
  theme: GameTheme;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  timeSeconds,
  remainingMines,
  theme,
}) => {
  return (
    <div className="status-bar">
      {/* Left: Stopwatch + Timer Digital Pill */}
      <div className="status-group left">
        <StopwatchIcon size={28} />
        <div className="digital-pill">
          <span className="digital-text">{timeSeconds}</span>
        </div>
      </div>

      {/* Right: Remaining Mines Pill + Mine Icon */}
      <div className="status-group right">
        <div className="digital-pill">
          <span className="digital-text">{remainingMines}</span>
        </div>
        {theme === 'blue-flower' ? (
          <FlowerIcon size={26} />
        ) : (
          <MineIcon size={28} />
        )}
      </div>
    </div>
  );
};
