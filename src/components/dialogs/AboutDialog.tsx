import React from 'react';
import { MineIcon } from '../icons/Icons';

interface AboutDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutDialog: React.FC<AboutDialogProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div className="aero-dialog" style={{ maxWidth: 400 }} onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <span>About Minesweeper</span>
          <button className="win-btn close" onClick={onClose}>✕</button>
        </div>

        <div className="dialog-content" style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          <div style={{ marginTop: 4 }}>
            <MineIcon size={46} />
          </div>
          <div>
            <h3 style={{ margin: '0 0 6px 0', color: '#1e3a8a', fontSize: 16 }}>Windows 7 Minesweeper Web</h3>
            <p style={{ margin: '0 0 8px 0', fontSize: 12, color: '#334155' }}>
              Version 1.0 (Web Edition)
            </p>
            <p style={{ margin: '0 0 10px 0', fontSize: 12, color: '#475569', lineHeight: 1.4 }}>
              Re-engineered with HTML5, React, TypeScript, SVG, and Web Audio API to deliver the authentic Windows 7 Aero Glass experience and gameplay mechanics directly inside your browser.
            </p>
            <p style={{ margin: 0, fontSize: 11, color: '#64748b' }}>
              All audio synthesized natively in browser. Zero external image dependencies.
            </p>
          </div>
        </div>

        <div className="dialog-footer">
          <button className="aero-btn primary" onClick={onClose}>OK</button>
        </div>
      </div>
    </div>
  );
};
