import React, { useState, useRef, useEffect } from 'react';
import { MineIcon } from './icons/Icons';
import { MenuBar } from './MenuBar';
import type { GameStatus } from '../types/minesweeper';

interface AeroWindowProps {
  children: React.ReactNode;
  animationsEnabled: boolean;
  isModalOpen: boolean;
  gameStatus: GameStatus;
  onNewGame: () => void;
  onOpenOptions: () => void;
  onOpenStats: () => void;
  onToggleTheme: () => void;
  onOpenHelp: () => void;
  onOpenAbout: () => void;
}

export const AeroWindow: React.FC<AeroWindowProps> = ({
  children,
  animationsEnabled,
  isModalOpen,
  gameStatus,
  onNewGame,
  onOpenOptions,
  onOpenStats,
  onToggleTheme,
  onOpenHelp,
  onOpenAbout,
}) => {
  const [isMaximized, setIsMaximized] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const windowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = windowRef.current;
    if (!el) return;
    if (!animationsEnabled || isMaximized || isMinimized || isModalOpen) {
      el.style.setProperty('--tilt-x', '0deg');
      el.style.setProperty('--tilt-y', '0deg');
    }
  }, [animationsEnabled, isMaximized, isMinimized, isModalOpen]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!animationsEnabled || isMaximized || isMinimized || isModalOpen) return;
    const el = windowRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--tilt-x', `${(-ny * 4).toFixed(2)}deg`);
    el.style.setProperty('--tilt-y', `${(nx * 4).toFixed(2)}deg`);
  };

  const handleMouseLeave = () => {
    const el = windowRef.current;
    if (!el) return;
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
  };

  const toggleMaximize = () => {
    setIsMaximized(!isMaximized);
  };

  const toggleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  if (isMinimized) {
    return (
      <div
        className="aero-window"
        style={{
          width: 240,
          cursor: 'pointer',
          position: 'fixed',
          bottom: 20,
          left: 20,
          zIndex: 1000,
        }}
        onClick={toggleMinimize}
      >
        <div className="aero-titlebar">
          <div className="titlebar-left">
            <MineIcon size={16} />
            <span className="titlebar-title">Minesweeper (Minimized)</span>
          </div>
          <div className="titlebar-controls">
            <button type="button" className="win-btn" title="Restore">☐</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={windowRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`aero-window ${isMaximized ? 'maximized' : ''} ${gameStatus === 'lost' && animationsEnabled ? 'window-shake' : ''}`}
      style={
        isMaximized
          ? {
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderRadius: 0,
              width: '100vw',
              height: '100vh',
              zIndex: 999,
            }
          : {}
      }
    >
      {/* Windows 7 Title Bar */}
      <div className="aero-titlebar" onDoubleClick={toggleMaximize}>
        <div className="titlebar-left">
          <MineIcon size={16} />
          <span className="titlebar-title">Minesweeper</span>
        </div>
        <div className="titlebar-controls">
          <button type="button" className="win-btn" onClick={toggleMinimize} title="Minimize">
            —
          </button>
          <button type="button" className="win-btn" onClick={toggleMaximize} title={isMaximized ? 'Restore' : 'Maximize'}>
            {isMaximized ? '❐' : '☐'}
          </button>
          <button
            type="button"
            className="win-btn close"
            onClick={() => {
              if (window.confirm('Do you want to close Minesweeper?')) {
                window.close();
              }
            }}
            title="Close"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Menu Bar */}
      <MenuBar
        onNewGame={onNewGame}
        onOpenOptions={onOpenOptions}
        onOpenStats={onOpenStats}
        onToggleTheme={onToggleTheme}
        onOpenHelp={onOpenHelp}
        onOpenAbout={onOpenAbout}
      />

      {/* Body / Game Area */}
      <div className="game-frame">
        {children}
      </div>
    </div>
  );
};
