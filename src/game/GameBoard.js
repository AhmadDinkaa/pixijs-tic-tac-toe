import * as PIXI from 'pixi.js';
import { gsap } from 'gsap';
import {
  BOARD_STYLE,
  COLORS,
  NEON_CORE_LAYERS,
  NEON_GLOW_LAYERS,
  strokeStyle,
} from '../config/theme.js';
import { Cell } from './Cell.js';

export class GameBoard {
  view = new PIXI.Container();
  #backgroundLayer = new PIXI.Container();
  #cellsLayer = new PIXI.Container();
  #effectsLayer = new PIXI.Container();
  #cells;
  #effects = [];
  #winLine;
  #size = 0;

  constructor(onMove, onStroke) {
    this.view.addChild(this.#backgroundLayer, this.#cellsLayer, this.#effectsLayer);
    this.#cells = Array.from({ length: 9 }, (_, index) => {
      const cell = new Cell(index, onMove, onStroke);
      this.#cellsLayer.addChild(cell.view);
      return cell;
    });
  }

  clear() {
    for (const effect of this.#effects) effect.kill();
    this.#effects.length = 0;
    this.#winLine?.destroy({ children: true });
    this.#winLine = null;
    for (const cell of this.#cells) cell.clear();
  }

  layout({ cellSize, gap, padding, boardX, boardY }, state) {
    this.clear();
    this.#size = cellSize;

    this.#cells.forEach((cell, i) => cell.layout(i, cellSize, gap, state.board[i]));

    const gridWidth = 3 * cellSize + 2 * gap;
    const gridHeight = gridWidth;
    const totalWidth = gridWidth + padding * 2;
    const totalHeight = gridHeight + padding * 2;
    const boardRadius = Math.max(10, cellSize * BOARD_STYLE.boardRadiusRatio);

    this.#drawBackground(totalWidth, totalHeight, padding, boardRadius);

    this.view.pivot.set(gridWidth / 2, gridHeight / 2);
    this.view.position.set(boardX, boardY);

    if (state.winningCombo) this.showWin(state, false);
    else if (state.outcome === 'draws') this.showDraw(false);
  }

  #drawBackground(totalWidth, totalHeight, padding, radius) {
    for (const child of this.#backgroundLayer.removeChildren()) {
      child.destroy({ children: true });
    }

    const x = -padding;
    const y = -padding;

    // Soft ambient outer glow (lime on left, purple on right)
    const outerGlow = new PIXI.Graphics();
    outerGlow.blendMode = PIXI.BLEND_MODES.ADD;
    outerGlow.lineStyle(10, COLORS.x, 0.06);
    outerGlow.drawRoundedRect(x - 1, y - 1, totalWidth + 2, totalHeight + 2, radius + 2);
    outerGlow.lineStyle(5, COLORS.o, 0.08);
    outerGlow.drawRoundedRect(x, y, totalWidth, totalHeight, radius);

    // Deep dark-navy glass panel
    const panel = new PIXI.Graphics();
    panel.beginFill(COLORS.board, 0.92);
    panel.drawRoundedRect(x, y, totalWidth, totalHeight, radius);
    panel.endFill();

    // Subtle glossy top sheen
    panel.lineStyle(1.5, COLORS.boardSheen, 0.08);
    panel.moveTo(x + radius, y + 1.5);
    panel.lineTo(x + totalWidth - radius, y + 1.5);

    // Delicate dual-tone neon border
    panel.lineStyle(1.5, COLORS.o, 0.32);
    panel.drawRoundedRect(x, y, totalWidth, totalHeight, radius);

    // Subtle lime accent along the top-left corner arc
    panel.lineStyle(1.5, COLORS.x, 0.35);
    panel.moveTo(x, y + radius * 1.3);
    panel.lineTo(x, y + radius);
    panel.arc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5);
    panel.lineTo(x + totalWidth * 0.45, y);

    this.#backgroundLayer.addChild(outerGlow, panel);
  }

  draw(index, symbol) {
    this.#cells[index].draw(symbol);
  }

  showWin({ winningCombo, player }, animate = true) {
    const color = player === 'O' ? COLORS.o : COLORS.x;
    const coreColor = player === 'O' ? COLORS.oCore : COLORS.xCore;
    this.#highlightWinner(winningCombo, color, animate);
    this.#drawWinLine(winningCombo, color, coreColor, animate);
  }

  showDraw(animate = true) {
    this.#highlightWinner([0, 1, 2, 3, 4, 5, 6, 7, 8], COLORS.draw, animate);
  }

  #highlightWinner(combination, accentColor, animate) {
    for (const winIndex of combination) {
      const tween = this.#cells[winIndex].showWinFrame(accentColor, animate);
      if (tween) this.#effects.push(tween);
    }
  }

  #drawWinLine(combination, accentColor, coreColor, animate) {
    const cellSize = this.#size;
    const firstCell = this.#cells[combination[0]].view;
    const lastCell = this.#cells[combination[2]].view;

    const centerStartX = firstCell.x + cellSize / 2;
    const centerStartY = firstCell.y + cellSize / 2;
    const centerEndX = lastCell.x + cellSize / 2;
    const centerEndY = lastCell.y + cellSize / 2;

    const dx = centerEndX - centerStartX;
    const dy = centerEndY - centerStartY;
    const length = Math.hypot(dx, dy) || 1;
    const ux = dx / length;
    const uy = dy / length;
    const extension = cellSize * BOARD_STYLE.winLineExtensionRatio;

    const startX = centerStartX - ux * extension;
    const startY = centerStartY - uy * extension;
    const endX = centerEndX + ux * extension;
    const endY = centerEndY + uy * extension;

    const baseWidth = Math.max(3.5, Math.min(9, cellSize * BOARD_STYLE.winLineWidthRatio));

    const lineContainer = new PIXI.Container();
    const glow = new PIXI.Graphics();
    glow.blendMode = PIXI.BLEND_MODES.ADD;
    const core = new PIXI.Graphics();
    lineContainer.addChild(glow, core);

    this.#winLine = lineContainer;
    this.#effectsLayer.addChild(lineContainer);

    const drawLine = (progress) => {
      const curX = startX + (endX - startX) * progress;
      const curY = startY + (endY - startY) * progress;

      glow.clear();
      for (const layer of NEON_GLOW_LAYERS) {
        glow.lineStyle(strokeStyle(baseWidth * layer.widthMult, accentColor, layer.alpha));
        glow.moveTo(startX, startY);
        glow.lineTo(curX, curY);
      }

      core.clear();
      for (const layer of NEON_CORE_LAYERS) {
        const layerColor = layer.isCore ? coreColor : accentColor;
        core.lineStyle(strokeStyle(baseWidth * layer.widthMult, layerColor, layer.alpha));
        core.moveTo(startX, startY);
        core.lineTo(curX, curY);
      }
    };

    if (animate) {
      const animation = { progress: 0 };
      const tween = gsap.to(animation, {
        progress: 1,
        duration: 0.9,
        ease: 'none',
        onUpdate: () => drawLine(animation.progress),
      });
      this.#effects.push(tween);
    } else {
      drawLine(1);
    }
  }
}
