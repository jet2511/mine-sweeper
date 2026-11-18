import React, { useState } from 'react';
import type { GameSettings, Difficulty } from '../../types/minesweeper';

interface OptionsDialogProps {
  settings: GameSettings;
  isOpen: boolean;
  onClose: () => void;
  onSave: (newSettings: GameSettings) => void;
}

export const OptionsDialog: React.FC<OptionsDialogProps> = ({
  settings,
  isOpen,
  onClose,
  onSave,
}) => {
  const [difficulty, setDifficulty] = useState<Difficulty>(settings.difficulty);
  const [customRows, setCustomRows] = useState(settings.customRows);
  const [customCols, setCustomCols] = useState(settings.customCols);
  const [customMines, setCustomMines] = useState(settings.customMines);
  const [allowQuestionMarks, setAllowQuestionMarks] = useState(settings.allowQuestionMarks);
  const [soundEnabled, setSoundEnabled] = useState(settings.soundEnabled);
  const [animationsEnabled, setAnimationsEnabled] = useState(settings.animationsEnabled);
  const [theme, setTheme] = useState(settings.theme);

  if (!isOpen) return null;

  const handleSave = () => {
    // Validate custom values
    const safeRows = Math.max(9, Math.min(24, Number(customRows) || 9));
    const safeCols = Math.max(9, Math.min(30, Number(customCols) || 9));
    const maxMines = Math.floor((safeRows * safeCols) * 0.85);
    const safeMines = Math.max(10, Math.min(maxMines, Number(customMines) || 10));

    onSave({
      difficulty,
      customRows: safeRows,
      customCols: safeCols,
      customMines: safeMines,
      allowQuestionMarks,
      soundEnabled,
      animationsEnabled,
      theme,
    });
    onClose();
  };

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div className="aero-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <span>Options</span>
          <button className="win-btn close" onClick={onClose}>✕</button>
        </div>

        <div className="dialog-content">
          <fieldset style={{ border: '1px solid #b8cde6', borderRadius: 4, padding: '10px 14px', marginBottom: 14 }}>
            <legend style={{ fontWeight: 600, color: '#1e3a8a', padding: '0 6px' }}>Difficulty</legend>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="diff"
                  checked={difficulty === 'beginner'}
                  onChange={() => setDifficulty('beginner')}
                />
                <span><strong>Beginner</strong> (9 × 9 tiles, 10 mines)</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="diff"
                  checked={difficulty === 'intermediate'}
                  onChange={() => setDifficulty('intermediate')}
                />
                <span><strong>Intermediate</strong> (16 × 16 tiles, 40 mines)</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="diff"
                  checked={difficulty === 'expert'}
                  onChange={() => setDifficulty('expert')}
                />
                <span><strong>Advanced / Expert</strong> (16 × 30 tiles, 99 mines)</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="diff"
                  checked={difficulty === 'custom'}
                  onChange={() => setDifficulty('custom')}
                />
                <span><strong>Custom</strong></span>
              </label>

              {difficulty === 'custom' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 4, paddingLeft: 22 }}>
                  <div>
                    <label style={{ fontSize: 11, color: '#555' }}>Height (9-24)</label>
                    <input
                      type="number"
                      min={9}
                      max={24}
                      value={customRows}
                      onChange={(e) => setCustomRows(Number(e.target.value))}
                      style={{ width: '100%', padding: '2px 4px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, color: '#555' }}>Width (9-30)</label>
                    <input
                      type="number"
                      min={9}
                      max={30}
                      value={customCols}
                      onChange={(e) => setCustomCols(Number(e.target.value))}
                      style={{ width: '100%', padding: '2px 4px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, color: '#555' }}>Mines (10-600)</label>
                    <input
                      type="number"
                      min={10}
                      max={600}
                      value={customMines}
                      onChange={(e) => setCustomMines(Number(e.target.value))}
                      style={{ width: '100%', padding: '2px 4px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
              )}
            </div>
          </fieldset>

          <fieldset style={{ border: '1px solid #b8cde6', borderRadius: 4, padding: '10px 14px', marginBottom: 14 }}>
            <legend style={{ fontWeight: 600, color: '#1e3a8a', padding: '0 6px' }}>Preferences</legend>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={allowQuestionMarks}
                  onChange={(e) => setAllowQuestionMarks(e.target.checked)}
                />
                <span>Allow question marks (marks with ?)</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={soundEnabled}
                  onChange={(e) => setSoundEnabled(e.target.checked)}
                />
                <span>Play sound effects</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={animationsEnabled}
                  onChange={(e) => setAnimationsEnabled(e.target.checked)}
                />
                <span>Display animations</span>
              </label>
            </div>
          </fieldset>

          <fieldset style={{ border: '1px solid #b8cde6', borderRadius: 4, padding: '10px 14px' }}>
            <legend style={{ fontWeight: 600, color: '#1e3a8a', padding: '0 6px' }}>Visual Appearance</legend>
            <div style={{ display: 'flex', gap: 16 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="theme"
                  checked={theme === 'green-mine'}
                  onChange={() => setTheme('green-mine')}
                />
                <span>Classic Green Jelly (Mines)</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="theme"
                  checked={theme === 'blue-flower'}
                  onChange={() => setTheme('blue-flower')}
                />
                <span>Blue Garden (Flowers)</span>
              </label>
            </div>
          </fieldset>
        </div>

        <div className="dialog-footer">
          <button className="aero-btn primary" onClick={handleSave}>OK</button>
          <button className="aero-btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
};
