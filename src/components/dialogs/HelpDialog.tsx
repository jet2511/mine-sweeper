import React from 'react';

interface HelpDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpDialog: React.FC<HelpDialogProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div className="aero-dialog" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <span>How to Play Minesweeper</span>
          <button className="win-btn close" onClick={onClose}>✕</button>
        </div>

        <div className="dialog-content" style={{ maxHeight: 420, overflowY: 'auto' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#1e3a8a' }}>Game Objective</h4>
          <p style={{ margin: '0 0 12px 0', lineHeight: 1.5 }}>
            The objective is to locate and uncover all hidden mines on the board without detonating any of them.
          </p>

          <h4 style={{ margin: '0 0 8px 0', color: '#1e3a8a' }}>Controls & Actions</h4>
          <ul style={{ paddingLeft: 20, margin: '0 0 12px 0', lineHeight: 1.6 }}>
            <li><strong>Left Click:</strong> Reveal an uncovered square. Your first click is always guaranteed safe and opens up a clear area.</li>
            <li><strong>Right Click:</strong> Mark an uncovered square with a Flag (or Question Mark). Flagged squares cannot be accidentally clicked.</li>
            <li><strong>Chording (Middle Click / Double Click / Click on revealed number):</strong> If you have marked the correct number of adjacent flags around an uncovered number, clicking that number will quickly uncover all remaining adjacent tiles!</li>
            <li><strong>F2:</strong> Start a New Game.</li>
            <li><strong>F4:</strong> View Statistics.</li>
            <li><strong>F5:</strong> Game Options & Difficulty settings.</li>
            <li><strong>F7:</strong> Change Appearance (Classic Green Mine vs. Blue Flower).</li>
          </ul>

          <h4 style={{ margin: '0 0 8px 0', color: '#1e3a8a' }}>Numbers Meaning</h4>
          <p style={{ margin: 0, lineHeight: 1.5 }}>
            Each revealed number tells you exactly how many mines are hiding in the 8 neighboring squares (horizontally, vertically, and diagonally).
          </p>
        </div>

        <div className="dialog-footer">
          <button className="aero-btn primary" onClick={onClose}>Got it</button>
        </div>
      </div>
    </div>
  );
};
