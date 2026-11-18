# Windows 7 Minesweeper (Web Edition)

A pixel-faithful reproduction of the classic **Windows 7 / Vista Minesweeper** built using modern web technologies: **React 19**, **TypeScript**, **Vite**, **SVG Graphics**, and the **Web Audio API**.

![Minesweeper](public/favicon.svg)

## ✨ Features

- **Authentic Windows 7 Aero Glass UI**:
  - Translucent frosted glass borders, titlebar reflection, and window controls (`—`, `☐`, `✕`).
  - Native-feeling menu bar (`Game`, `Help`) with shortcut keys.
  - High-gloss emerald jelly buttons with Aero specular reflections and pressed states.
  - Bottom status bar with pocket stopwatch icon and digital timer pill on the left, remaining mine counter pill and 3D metallic spiky mine icon on the right.
- **Classic Gameplay Mechanics**:
  - **Safe First Click Guarantee**: First click always opens an empty safe area (3×3 opening).
  - **Recursive Flood Fill**: Contiguous 0-mine regions cascade open instantly.
  - **Chording**: Left-click or middle-click on an uncovered number to reveal remaining unflagged adjacent tiles once flagged count matches.
  - **Flags & Question Marks**: Right-click cycles between Unflagged ➔ Flag ➔ Question Mark ➔ Unflagged.
- **Difficulty Modes**:
  - **Beginner**: 9 × 9 grid, 10 mines
  - **Intermediate**: 16 × 16 grid, 40 mines
  - **Advanced / Expert**: 16 × 30 grid, 99 mines (authentic Windows 7 layout)
  - **Custom**: Configure your own rows, columns, and mine counts
- **Dual Visual Themes**:
  - Classic Green Jelly (Mines)
  - Blue Garden (Flowers)
- **Zero External Image/Audio Assets**:
  - All icons rendered via sharp vector SVG.
  - All sound effects (clicks, flags, explosions, chording, fanfare) synthesized natively in real-time via the Web Audio API.
- **Offline & Persistence**:
  - Settings and high-score statistics automatically saved in `localStorage`.

## ⌨️ Shortcuts

- **F2**: New Game
- **F4**: Statistics
- **F5**: Options
- **F7**: Change Appearance
- **F1**: Help
- **Esc**: Close open dialogs

## 🛠️ Development

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Run unit tests
npm test

# Build for production
npm run build
```

## 🚀 Deployment

Automated deployment to GitHub Pages via GitHub Actions is preconfigured in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) on push to the `master` branch.
