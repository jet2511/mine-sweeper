import React, { useState, useEffect, useRef } from 'react';

interface MenuBarProps {
  onNewGame: () => void;
  onOpenOptions: () => void;
  onOpenStats: () => void;
  onToggleTheme: () => void;
  onOpenHelp: () => void;
  onOpenAbout: () => void;
}

export const MenuBar: React.FC<MenuBarProps> = ({
  onNewGame,
  onOpenOptions,
  onOpenStats,
  onToggleTheme,
  onOpenHelp,
  onOpenAbout,
}) => {
  const [activeMenu, setActiveMenu] = useState<'game' | 'help' | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMenuClick = (menu: 'game' | 'help') => {
    setActiveMenu(activeMenu === menu ? null : menu);
  };

  const handleMouseEnter = (menu: 'game' | 'help') => {
    if (activeMenu !== null) {
      setActiveMenu(menu);
    }
  };

  return (
    <div className="menu-bar" ref={menuRef}>
      {/* Game Menu */}
      <div
        className={`menu-item ${activeMenu === 'game' ? 'active' : ''}`}
        onClick={() => handleMenuClick('game')}
        onMouseEnter={() => handleMouseEnter('game')}
      >
        Game
        {activeMenu === 'game' && (
          <div className="menu-dropdown">
            <div
              className="dropdown-entry"
              onClick={() => {
                onNewGame();
                setActiveMenu(null);
              }}
            >
              <span>New Game</span>
              <span className="shortcut-hint">F2</span>
            </div>
            <div
              className="dropdown-entry"
              onClick={() => {
                onOpenStats();
                setActiveMenu(null);
              }}
            >
              <span>Statistics</span>
              <span className="shortcut-hint">F4</span>
            </div>
            <div
              className="dropdown-entry"
              onClick={() => {
                onOpenOptions();
                setActiveMenu(null);
              }}
            >
              <span>Options</span>
              <span className="shortcut-hint">F5</span>
            </div>
            <div
              className="dropdown-entry"
              onClick={() => {
                onToggleTheme();
                setActiveMenu(null);
              }}
            >
              <span>Change Appearance</span>
              <span className="shortcut-hint">F7</span>
            </div>
            <div className="dropdown-divider" />
            <div
              className="dropdown-entry"
              onClick={() => {
                if (window.confirm('Do you really want to quit Minesweeper?')) {
                  window.close();
                }
                setActiveMenu(null);
              }}
            >
              <span>Exit</span>
            </div>
          </div>
        )}
      </div>

      {/* Help Menu */}
      <div
        className={`menu-item ${activeMenu === 'help' ? 'active' : ''}`}
        onClick={() => handleMenuClick('help')}
        onMouseEnter={() => handleMouseEnter('help')}
      >
        Help
        {activeMenu === 'help' && (
          <div className="menu-dropdown">
            <div
              className="dropdown-entry"
              onClick={() => {
                onOpenHelp();
                setActiveMenu(null);
              }}
            >
              <span>View Help</span>
              <span className="shortcut-hint">F1</span>
            </div>
            <div className="dropdown-divider" />
            <div
              className="dropdown-entry"
              onClick={() => {
                onOpenAbout();
                setActiveMenu(null);
              }}
            >
              <span>About Minesweeper</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
