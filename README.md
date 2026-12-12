<div align="center">

<img src="docs/media/banner.webp" alt="Tic Tac Toe — Neon HTML5 Game" width="100%">

# Tic Tac Toe

**A responsive neon HTML5 game built with PixiJS, GSAP, and Web Audio API**

![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=000)
![PixiJS](https://img.shields.io/badge/PixiJS-7.4.3-E91E63?style=flat-square)
![GSAP](https://img.shields.io/badge/GSAP-3.15.0-88CE02?style=flat-square&logo=greensock&logoColor=fff)
![Vite](https://img.shields.io/badge/Vite-8.3.4-646CFF?style=flat-square&logo=vite&logoColor=fff)
![Tests](https://img.shields.io/badge/Tests-25%20passing-2EA44F?style=flat-square)

</div>

---

## About

A responsive local two-player Tic-Tac-Toe game built for the browser. This project demonstrates practical HTML5 game development skills: procedural vector graphics with PixiJS, timeline and tween animations with GSAP, responsive layout calculations for portrait and landscape viewports, centralized audio management, and asset optimization.

## Live Demo

[Play the game](https://ahmaddinkaa.github.io/pixijs-tic-tac-toe/)

## Gameplay Preview

[Watch gameplay (MP4)](docs/media/gameplay.mp4)

## Screenshots

| Landscape Orientation | Portrait Orientation |
| :---: | :---: |
| <img src="docs/media/landscape.webp" alt="Landscape gameplay" width="600"> | <img src="docs/media/portrait.webp" alt="Portrait gameplay" width="220"> |

## Features

- **Local Two-Player Gameplay:** Turn-based play on the same device with instant win and draw detection.
- **Procedural Neon Graphics:** Vector X and O symbols rendered with multi-layer additive glow and bright cores via `PIXI.Graphics`.
- **Animated Outcomes:** Animated winning line and winning cell highlights, plus a neutral highlight animation on draw.
- **Responsive Layouts:** Dedicated portrait and landscape arrangements that recalculate cleanly on window resize while preserving board state.
- **Session Score Tracking:** Separate counters for X wins, O wins, and draws retained across rounds.
- **Interactive Audio & Persistence:** Sound toggle button with mute state saved in `localStorage`.
- **Synthesized Draw Sound:** Neutral two-tone draw sound generated procedurally using the Web Audio API (`OscillatorNode` and `GainNode`).
- **Asset Loading Indicator:** Lightweight HTML/CSS progress bar reflecting real texture loading progress, with error handling on failure.

## Tech Stack

| Technology | Version | Role |
| :--- | :--- | :--- |
| **JavaScript** | ES Modules | Core game logic, state management, and UI |
| **PixiJS** | `^7.4.3` | 2D WebGL rendering, sprites, and vector graphics |
| **GSAP** | `^3.15.0` | Symbol drawing timelines, UI transitions, and delayed calls |
| **Vite** | `^8.3.4` | Development server and production bundling |
| **Web Audio API** | Browser API | Procedural draw sound synthesis |
| **Node.js Test Runner** | `node:test` | Zero-dependency unit testing for game rules |

## Architecture

The project uses a modular, object-oriented structure that separates pure game rules from rendering, UI, and infrastructure managers:

- **`Game`** — Top-level controller coordinating `GameLogic`, `GameBoard`, `HUD`, `AudioManager`, and window resize events.
- **`GameLogic`** — Pure, framework-agnostic rules engine managing board state, turn switching, win/draw detection, score tracking, and immutable state snapshots.
- **`GameBoard`** — Manages layered containers (`background`, `cells`, `effects`), 9 `Cell` instances, and the animated winning line.
- **`Cell`** — Handles individual cell rendering, pointer input, procedural X/O drawing animations, and idempotent win/draw frames.
- **`HUD`** — Manages the title, normalized turn/result status banners, intro animation, and sound toggle button.
- **`ScoreBoard` & `NewRoundButton`** — Encapsulate score plate rendering/animations and the round reset button.
- **`AudioManager`** — Centralizes MP3 playback, Web Audio draw synthesis, `localStorage` mute persistence, and resource cleanup.
- **`assets.js` & `layout.js`** — Handle texture loading with progress callbacks and responsive coordinate calculations.

```text
src/
├── config/
│   ├── layouts.js          # Portrait/landscape layout metrics and status normalization
│   └── theme.js            # Color palette, board proportions, neon glow layers
├── game/
│   ├── Cell.js             # Cell rendering, X/O animations, win/draw frames
│   ├── Game.js             # Main game controller
│   ├── GameBoard.js        # 3x3 board, layered containers, winning line
│   └── GameLogic.js        # Pure rules, win/draw detection, score state
├── managers/
│   ├── assets.js           # WebP texture loader and sprite helper
│   ├── AudioManager.js     # MP3 playback, Web Audio synth, mute persistence
│   └── layout.js           # Responsive layout calculations
├── styles/
│   └── style.css           # Fullscreen canvas and loader styles
├── ui/
│   ├── HUD.js              # Title, status banner, sound button, intro
│   ├── NewRoundButton.js   # Round reset button
│   └── ScoreBoard.js       # Score plates and counters
└── main.js                 # Entry point, PIXI.Application, loader, HMR dispose
```

```mermaid
flowchart TD
    main["main.js"] --> Game
    main --> AudioManager
    main --> assets["assets.js"]
    Game --> GameLogic
    Game --> GameBoard
    Game --> HUD
    Game --> AudioManager
    Game --> layout["layout.js"]
    GameBoard --> Cell
    HUD --> ScoreBoard
    HUD --> NewRoundButton
```

## Performance Optimization

All UI and background PNG assets were converted to **WebP** while preserving original resolutions, aspect ratios, and alpha transparency:

| Metric | Before | After | Reduction |
|---|---:|---:|---:|
| Image assets | 16.56 MB | 2.06 MB | 87.6% |
| Production build | 17.20 MB | 2.70 MB | 84.3% |

Additional resource and lifecycle practices in the codebase:
- **Graphics & Container Cleanup:** `Cell.clear()`, `GameBoard.clear()`, and `Game.destroy()` explicitly destroy PixiJS display objects (`{ children: true }`) to reduce the risk of GPU and memory leaks on round resets and HMR reloads.
- **GSAP Lifecycle Management:** Active tweens, timelines, and `delayedCall` instances are tracked and killed on reset, resize, or destruction, with `overwrite: true` on interactive button tweens.
- **Audio Cleanup:** `AudioManager` disconnects `OscillatorNode` and `GainNode` instances on `onended` and `stopAll()`, and closes `AudioContext` on `destroy()`.

## Testing

The core game rules in `GameLogic` are covered by **25 automated unit tests** using the built-in Node.js test runner (`node:test` and `node:assert/strict`):

- Initial state verification
- Turn switching between X and O
- All 8 winning combinations for both X and O
- Draw detection and win priority over draw on the 9th move
- Rejection of occupied cells, invalid indices, and post-round moves
- Score tracking, round reset, and state immutability

Run the test suite:

```bash
npm test
```

## Getting Started

**Prerequisites:** Node.js 22.12+ (22.x recommended) and npm.

```bash
# Install dependencies
npm ci

# Start local development server
npm run dev

# Run unit tests
npm test

# Build for production
npm run build

# Preview production build locally
npm run preview
```

## Asset Credits

- [Asset credits](ASSET_CREDITS.md) — sources and authors.
- [Asset licenses](ASSET_LICENSES.md) — separate media licensing terms.

## License

Source code is licensed under the [MIT License](LICENSE). Media assets and third-party dependencies are subject to their respective terms.
