import * as PIXI from 'pixi.js';
import { gsap } from 'gsap';
import { COLORS } from '../config/theme.js';
import { sprite } from '../managers/assets.js';

export class ScoreBoard {
  view = new PIXI.Container();
  #labels;

  constructor(textures) {
    this.#labels = {
      X: this.#plate(textures.scoreX, -110, 115, 12, COLORS.x),
      draws: this.#plate(textures.scoreDraw, 0, 132, 28, COLORS.text),
      O: this.#plate(textures.scoreO, 110, 119, 12, COLORS.o),
    };
  }

  update({ scores, outcome }) {
    if (outcome) this.#animate(this.#labels[outcome]);
    for (const [key, label] of Object.entries(this.#labels)) {
      label.text = String(scores[key]);
      label.style.fontSize = Math.min(16, 48 / label.text.length);
    }
  }

  destroy() {
    for (const label of Object.values(this.#labels)) gsap.killTweensOf(label.scale);
  }

  // Each PNG has its own padding and a different amount of room after the colon.
  #plate(texture, x, width, numberX, fill) {
    const plate = sprite(texture);
    plate.scale.set(width / texture.width);
    plate.x = x;
    const number = new PIXI.Text('0', { fontFamily: 'Arial', fontSize: 16, fontWeight: 'bold', fill });
    number.resolution = 2;
    number.anchor.set(0.5);
    number.position.set(x + numberX, 0);
    this.view.addChild(plate, number);
    return number;
  }

  #animate(textObject) {
    gsap.killTweensOf(textObject.scale);

    gsap.fromTo(
      textObject.scale,
      { x: 1, y: 1 },
      {
        x: 1.25,
        y: 1.25,
        duration: 0.2,
        ease: 'power2.out',
        yoyo: true,
        repeat: 1,
      }
    );
  }
}
