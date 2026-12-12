import { layouts } from '../config/layouts.js';

export function calculateLayout(width, height) {
  // Ориентация определяет две существующие схемы расположения элементов.
  const isLandscape = width > height;

  const gap = 5;
  const padding = 15;
  const layout = isLandscape ? layouts.landscape : layouts.portrait;
  const shortSide = Math.min(width, height);
  const margin = Math.min(20, shortSide * 0.045);
  const soundSize = Math.min(64, shortSide * 0.13);
  const leftWidth = width * layout.hudFraction;
  const hudScale = Math.min(layout.maxScale, (leftWidth - 2 * margin) / 320,
    (height - 2 * margin) * layout.heightFraction / layout.height);
  const hudHeight = layout.height * hudScale;
  const boardWidth = isLandscape ? width - leftWidth : width;
  const boardHeight = isLandscape ? height - soundSize - margin : height - hudHeight;
  const boardSize = Math.min(450, boardWidth - 2 * margin - 2 * padding,
    boardHeight - 2 * margin - 2 * padding);

  const cellSize = Math.max(1, (boardSize - gap * 2) / 3);
  const panelBoardSize = 3 * cellSize + 2 * gap + padding * 2;
  const uiX = leftWidth / 2;
  const top = (height - hudHeight - (isLandscape ? 0 : panelBoardSize)) / 2;
  const boardX = isLandscape ? leftWidth + boardWidth / 2 : width / 2;
  const boardY = isLandscape ? Math.min(height / 2, boardHeight - margin - panelBoardSize / 2)
    : top + layout.boardTop * hudScale + panelBoardSize / 2;
  const lowerTop = top + (isLandscape ? 0 : panelBoardSize);

  return {
    background: { width, height, isLandscape },
    board: { boardX, boardY, cellSize, gap, padding },
    hud: { layout, hudScale, uiX, top, lowerTop, width, height, margin, soundSize },
  };
}
