import * as PIXI from 'pixi.js';

export const COLORS = {
  background: 0x101827,
  board: 0x0d1629,
  boardSheen: 0xffffff,
  cell: 0x182540,
  cellHighlight: 0x243659,
  cellBorder: 0x2e426b,
  cellShadow: 0x09101f,
  x: 0xb9f34c,
  xCore: 0xf4ffe0,
  o: 0xbb9aff,
  oCore: 0xf5efff,
  draw: 0xb8c0cc,
  text: 0xffffff,
};

export const BOARD_STYLE = {
  boardRadiusRatio: 0.18,
  cellRadiusRatio: 0.11,
  strokeWidthRatio: 0.085,
  winLineWidthRatio: 0.065,
  winLineExtensionRatio: 0.42,
  winFrameWidthRatio: 0.028,
};

export const NEON_GLOW_LAYERS = [
  { widthMult: 3.4, alpha: 0.018 },
  { widthMult: 3.0, alpha: 0.025 },
  { widthMult: 2.6, alpha: 0.035 },
  { widthMult: 2.25, alpha: 0.05 },
  { widthMult: 1.95, alpha: 0.07 },
  { widthMult: 1.65, alpha: 0.10 },
  { widthMult: 1.4, alpha: 0.14 },
  { widthMult: 1.2, alpha: 0.18 },
];

export const NEON_CORE_LAYERS = [
  { widthMult: 1.0, alpha: 0.95, isCore: false },
  { widthMult: 0.38, alpha: 0.95, isCore: true },
];

export function strokeStyle(width, color, alpha = 1) {
  return {
    width,
    color,
    alpha,
    cap: PIXI.LINE_CAP.ROUND,
    join: PIXI.LINE_JOIN.ROUND,
  };
}
