import * as PIXI from 'pixi.js';
import { gsap } from 'gsap';
import { sprite } from '../managers/assets.js';
import { NewRoundButton } from './NewRoundButton.js';
import { ScoreBoard } from './ScoreBoard.js';

import { COLORS } from '../config/theme.js';
import { STATUS_TRANSFORMS } from '../config/layouts.js';

export class HUD {
  #textures;
  #result;
  #intro;
  #soundContent;
  #soundIcon;
  #muteSlash;
  title;
  status = new PIXI.Container();
  soundButton = new PIXI.Container();
  scores;
  round;

  constructor(textures, onReset, onToggleSound) {
    this.#textures = textures;
    this.title = sprite(textures.title);
    this.#setupSoundButton(textures.sound, onToggleSound);
    this.#result = sprite(textures['TURN: X']);
    this.status.addChild(this.#result);
    this.round = new NewRoundButton(textures.round, onReset);
    this.scores = new ScoreBoard(textures);
  }

  #setupSoundButton(texture, onToggleSound) {
    const content = new PIXI.Container();
    const icon = sprite(texture);
    const slash = new PIXI.Graphics();

    const half = texture.width * 0.2;
    const strokeWidth = Math.max(4, texture.width * 0.045);
    slash.lineStyle({
      width: strokeWidth,
      color: COLORS.text,
      alpha: 0.9,
      cap: PIXI.LINE_CAP.ROUND,
    });
    slash.moveTo(-half, half);
    slash.lineTo(half, -half);
    slash.visible = false;

    content.addChild(icon, slash);
    this.soundButton.addChild(content);

    const hitRadius = texture.width * 0.3;
    this.soundButton.hitArea = new PIXI.Circle(0, 0, hitRadius);
    this.soundButton.eventMode = 'static';
    this.soundButton.cursor = 'pointer';

    const pressIn = () => {
      gsap.to(content.scale, { x: 0.88, y: 0.88, duration: 0.08, ease: 'power2.out', overwrite: true });
    };
    const pressOut = () => {
      gsap.to(content.scale, { x: 1, y: 1, duration: 0.14, ease: 'back.out(2)', overwrite: true });
    };

    this.soundButton.on('pointerdown', pressIn);
    this.soundButton.on('pointerup', pressOut);
    this.soundButton.on('pointerupoutside', pressOut);
    this.soundButton.on('pointertap', () => onToggleSound?.());

    this.#soundContent = content;
    this.#soundIcon = icon;
    this.#muteSlash = slash;
  }

  updateSoundState(muted) {
    this.#soundIcon.alpha = muted ? 0.45 : 1;
    this.#muteSlash.visible = muted;
  }

  updateStatus({ player, outcome }) {
    const message = !outcome ? `TURN: ${player}`
      : outcome === 'draws' ? 'DRAW!' : `PLAYER ${player} WINS!`;
    const result = this.#result;
    result.texture = this.#textures[message];
    const { width, scaleX, scaleY, offsetX, offsetY } = STATUS_TRANSFORMS[message];
    const baseScale = width / result.texture.width;
    result.scale.set(baseScale * scaleX, baseScale * scaleY);
    result.position.set(offsetX, offsetY);
  }

  layout({ layout, hudScale, uiX, top, lowerTop, width, height, margin, soundSize }) {
    const { title, status, soundButton, round, scores } = this;
    this.#intro?.kill();
    title.alpha = status.alpha = 1;
    title.scale.set(layout.titleWidth * hudScale / title.texture.width);
    status.scale.set(hudScale);
    scores.view.scale.set(hudScale);
    round.resize(layout.roundWidth * hudScale);
    title.position.set(uiX, top + layout.titleY * hudScale);
    status.position.set(uiX, top + layout.statusY * hudScale);
    scores.view.position.set(uiX, lowerTop + layout.scoreY * hudScale);
    round.view.position.set(uiX, lowerTop + layout.roundY * hudScale);
    // The visible icon occupies the middle 44% of its source image.
    soundButton.scale.set(soundSize / (this.#soundIcon.texture.width * 0.44));
    soundButton.position.set(width - margin - soundSize / 2, height - margin - soundSize / 2);
  }

  destroy() {
    this.#intro?.kill();
    this.scores.destroy();
    gsap.killTweensOf(this.round.view.scale);
    gsap.killTweensOf(this.#soundContent.scale);
  }

  animateIntro() {
    const { title, status } = this;
    this.#intro = gsap.timeline()
      .from(title, { alpha: 0, y: title.y - 25, duration: 0.6, ease: 'power2.out' })
      .from(status, { alpha: 0, y: status.y - 15, duration: 0.4, ease: 'power2.out' }, '-=0.2');
  }
}
