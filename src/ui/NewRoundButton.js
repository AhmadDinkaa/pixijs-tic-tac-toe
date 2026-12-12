import * as PIXI from 'pixi.js';
import { gsap } from 'gsap';
import { sprite } from '../managers/assets.js';

export class NewRoundButton {
  view;
  #scale = 1;

  constructor(texture, onReset) {
    const resetButton = this.view = sprite(texture);
    resetButton.eventMode = 'static';
    resetButton.cursor = 'pointer';
    // Local coordinates relative to the centre of the 2172 x 724 PNG.
    resetButton.hitArea = new PIXI.RoundedRectangle(-940, -205, 1860, 410, 190);
    resetButton.on('pointertap', onReset);

    resetButton.on('pointerdown', () => {
      resetButton.alpha = 0.7;
      gsap.to(resetButton.scale, {
        x: this.#scale * 0.94,
        y: this.#scale * 0.94,
        duration: 0.12,
        ease: 'power2.out',
        overwrite: true,
      });
    });

    resetButton.on('pointerup', this.#restore, this);
    resetButton.on('pointerupoutside', this.#restore, this);
  }

  resize(width) {
    gsap.killTweensOf(this.view.scale);
    this.view.alpha = 1;
    this.#scale = width / this.view.texture.width;
    this.view.scale.set(this.#scale);
  }

  #restore() {
    const resetButton = this.view;
    resetButton.alpha = 1;

    gsap.to(resetButton.scale, {
      x: this.#scale,
      y: this.#scale,
      duration: 0.12,
      ease: 'power2.out',
      overwrite: true,
    });
  }
}
