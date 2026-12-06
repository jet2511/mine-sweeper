import React, { useState } from 'react';
import { MineIcon } from './icons/Icons';
import { MenuBar } from './MenuBar';

interface AeroWindowProps {
  children: React.ReactNode;
  onNewGame: () => void;
  onOpenOptions: () => void;
  onOpenStats: () => void;
  onToggleTheme: () => void;
  onOpenHelp: () => void;
  onOpenAbout: () => void;
}

export const AeroWindow: React.FC<AeroWindowProps> = ({
  children,
  onNewGame,
  onOpenOptions,
  onOpenStats,
  onToggleTheme,
  onOpenHelp,
  onOpenAbout,
}) => {
  const [isMaximized, setIsMaximized] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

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
      className={`aero-window ${isMaximized ? 'maximized' : ''}`}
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
