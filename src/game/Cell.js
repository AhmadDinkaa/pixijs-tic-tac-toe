import * as PIXI from 'pixi.js';
import { gsap } from 'gsap';
import {
  BOARD_STYLE,
  COLORS,
  NEON_CORE_LAYERS,
  NEON_GLOW_LAYERS,
  strokeStyle,
} from '../config/theme.js';

export class Cell {
  view = new PIXI.Graphics();
  #animation;
  #winFrame = null;
  #onStroke;
  #size = 0;

  constructor(index, onMove, onStroke) {
    this.#onStroke = onStroke;
    this.view.eventMode = 'static';
    this.view.cursor = 'pointer';
    this.view.on('pointertap', () => onMove(index));
  }

  clear() {
    this.#animation?.kill();
    this.#animation = null;
    this.#winFrame = null;
    for (const child of this.view.removeChildren()) {
      child.destroy({ children: true });
    }
  }

  layout(index, cellSize, gap, symbol) {
    this.#size = cellSize;
    const cell = this.view;
    cell.clear();

    const row = Math.floor(index / 3);
    const column = index % 3;
    const radius = Math.max(4, cellSize * BOARD_STYLE.cellRadiusRatio);

    // Subtle outer drop shadow for recessed depth
    cell.beginFill(COLORS.cellShadow, 0.55);
    cell.drawRoundedRect(0, 2, cellSize, cellSize, radius);
    cell.endFill();

    // Main deep navy cell surface
    cell.beginFill(COLORS.cell);
    cell.drawRoundedRect(0, 0, cellSize, cellSize, radius);
    cell.endFill();

    // Subtle top-edge highlight
    cell.lineStyle(1, COLORS.cellHighlight, 0.45);
    cell.moveTo(radius, 1);
    cell.lineTo(cellSize - radius, 1);

    // Crisp subtle border
    cell.lineStyle(1.2, COLORS.cellBorder, 0.75);
    cell.drawRoundedRect(0, 0, cellSize, cellSize, radius);

    cell.position.set(
      column * (cellSize + gap),
      row * (cellSize + gap)
    );

    if (symbol) this.draw(symbol, false);
  }

  draw(symbol, animate = true) {
    if (symbol === 'X') this.#drawX(animate);
    else this.#drawO(animate);
  }

  showWinFrame(accentColor, animate = true) {
    if (this.#winFrame) {
      gsap.killTweensOf(this.#winFrame);
      this.#winFrame.destroy({ children: true });
      this.#winFrame = null;
    }

    const cellSize = this.#size;
    const radius = Math.max(4, cellSize * BOARD_STYLE.cellRadiusRatio);
    const frameWidth = Math.max(2, Math.min(4, cellSize * BOARD_STYLE.winFrameWidthRatio));

    const frame = new PIXI.Graphics();
    frame.blendMode = PIXI.BLEND_MODES.ADD;
    frame.lineStyle(frameWidth * 2, accentColor, 0.25);
    frame.drawRoundedRect(0, 0, cellSize, cellSize, radius);
    frame.lineStyle(frameWidth, accentColor, 0.95);
    frame.drawRoundedRect(0, 0, cellSize, cellSize, radius);
    this.view.addChild(frame);
    this.#winFrame = frame;

    if (!animate) return null;

    frame.alpha = 0;
    return gsap.to(frame, {
      alpha: 1,
      duration: 0.5,
      ease: 'power2.out',
    });
  }

  #baseStrokeWidth() {
    return Math.max(4, Math.min(11, this.#size * BOARD_STYLE.strokeWidthRatio));
  }

  #createNeonPair() {
    const container = new PIXI.Container();
    const glow = new PIXI.Graphics();
    glow.blendMode = PIXI.BLEND_MODES.ADD;
    const core = new PIXI.Graphics();
    container.addChild(glow, core);
    this.view.addChild(container);
    return { glow, core };
  }

  #strokeNeon(glow, core, color, coreColor, baseWidth, drawPath) {
    glow.clear();
    for (const layer of NEON_GLOW_LAYERS) {
      glow.lineStyle(strokeStyle(baseWidth * layer.widthMult, color, layer.alpha));
      drawPath(glow);
    }

    core.clear();
    for (const layer of NEON_CORE_LAYERS) {
      const layerColor = layer.isCore ? coreColor : color;
      core.lineStyle(strokeStyle(baseWidth * layer.widthMult, layerColor, layer.alpha));
      drawPath(core);
    }
  }

  #drawX(animate = true) {
    const crossSize = this.#size * 0.66;
    const offset = (this.#size - crossSize) / 2;
    const baseWidth = this.#baseStrokeWidth();

    const container = new PIXI.Container();
    const glow = new PIXI.Graphics();
    glow.blendMode = PIXI.BLEND_MODES.ADD;
    const colorLayer = new PIXI.Graphics();
    const coreLayer = new PIXI.Graphics();
    container.addChild(glow, colorLayer, coreLayer);
    this.view.addChild(container);

    let progress1 = 0;
    let progress2 = 0;

    const redrawX = () => {
      const drawStrokes = (g) => {
        if (progress1 > 0) {
          g.moveTo(offset, offset);
          g.lineTo(offset + crossSize * progress1, offset + crossSize * progress1);
        }
        if (progress2 > 0) {
          g.moveTo(offset, crossSize + offset);
          g.lineTo(offset + crossSize * progress2, offset + crossSize * (1 - progress2));
        }
      };

      glow.clear();
      for (const layer of NEON_GLOW_LAYERS) {
        glow.lineStyle(strokeStyle(baseWidth * layer.widthMult, COLORS.x, layer.alpha));
        drawStrokes(glow);
      }

      colorLayer.clear();
      const mainLayer = NEON_CORE_LAYERS[0];
      colorLayer.lineStyle(strokeStyle(baseWidth * mainLayer.widthMult, COLORS.x, mainLayer.alpha));
      drawStrokes(colorLayer);

      coreLayer.clear();
      const innerLayer = NEON_CORE_LAYERS[1];
      coreLayer.lineStyle(strokeStyle(baseWidth * innerLayer.widthMult, COLORS.xCore, innerLayer.alpha));
      drawStrokes(coreLayer);
    };

    if (animate) {
      const anim1 = { progress: 0 };
      const anim2 = { progress: 0 };
      const timeline = gsap.timeline();

      timeline.call(() => this.#onStroke());
      timeline.to(anim1, {
        progress: 1,
        duration: 0.4,
        ease: 'none',
        onUpdate: () => {
          progress1 = anim1.progress;
          redrawX();
        },
      });
      timeline.call(() => this.#onStroke(), null, '+=0.15');
      timeline.to(anim2, {
        progress: 1,
        duration: 0.4,
        ease: 'none',
        onUpdate: () => {
          progress2 = anim2.progress;
          redrawX();
        },
      });

      this.#animation = timeline;
    } else {
      progress1 = 1;
      progress2 = 1;
      redrawX();
    }
  }

  #drawO(animate = true) {
    const center = this.#size / 2;
    const radius = (this.#size * 0.66) / 2;
    const baseWidth = this.#baseStrokeWidth();

    const { glow, core } = this.#createNeonPair();

    const drawArc = (progress) => {
      this.#strokeNeon(glow, core, COLORS.o, COLORS.oCore, baseWidth, (g) => {
        if (progress >= 1) {
          g.drawCircle(center, center, radius);
        } else if (progress > 0) {
          g.moveTo(center + radius, center);
          g.arc(center, center, radius, 0, progress * Math.PI * 2);
        }
      });
    };

    if (animate) {
      const anim = { progress: 0 };
      this.#animation = gsap.to(anim, {
        progress: 1,
        duration: 0.9,
        ease: 'none',
        onUpdate: () => drawArc(anim.progress),
      });
    } else {
      drawArc(1);
    }
  }
}
