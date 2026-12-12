import { gsap } from 'gsap';
import { GameLogic } from './GameLogic.js';
import { GameBoard } from './GameBoard.js';
import { HUD } from '../ui/HUD.js';
import { sprite } from '../managers/assets.js';
import { calculateLayout } from '../managers/layout.js';

export class Game {
  #logic = new GameLogic();
  #app;
  #audio;
  #textures;
  #background;
  #board;
  #hud;
  #drawCall;

  constructor(app, textures, audio) {
    this.#app = app;
    this.#audio = audio;
    this.#textures = textures;
    this.#background = sprite(textures.portrait);
    const board = this.#board = new GameBoard(index => this.#move(index), () => audio.play('x'));
    const hud = this.#hud = new HUD(textures, this.reset, () => this.#toggleSound());
    hud.updateStatus(this.#logic.state);
    hud.updateSoundState(audio.muted);
    app.stage.addChild(this.#background, hud.title, hud.status,
      board.view, hud.soundButton, hud.scores.view, hud.round.view);
    this.#resize();
    hud.animateIntro();
    window.addEventListener('resize', this.#resize);
  }

  #move(index) {
    if (!this.#logic.move(index)) return;
    const state = this.#logic.state;
    const symbol = state.board[index];
    this.#board.draw(index, symbol);
    if (symbol === 'O') this.#audio.play('o');
    this.#hud.updateStatus(state);
    this.#hud.scores.update(state);
    if (state.winningCombo) {
      this.#board.showWin(state);
      this.#audio.play('win');
    } else if (state.outcome === 'draws') {
      const symbolDuration = symbol === 'X' ? 0.95 : 0.9;
      this.#drawCall = gsap.delayedCall(symbolDuration, () => {
        this.#board.showDraw(true);
        this.#audio.playDraw();
      });
    }
  }

  #toggleSound() {
    const muted = this.#audio.toggleMute();
    this.#hud.updateSoundState(muted);
  }

  reset = () => {
    this.#drawCall?.kill();
    this.#drawCall = null;
    this.#logic.reset();
    this.#board.clear();
    this.#hud.updateStatus(this.#logic.state);
  };

  #resize = () => {
    const { board, hud, background } = calculateLayout(window.innerWidth, window.innerHeight);
    const { width, height, isLandscape } = background;
    const image = this.#background;
    image.texture = isLandscape ? this.#textures.landscape : this.#textures.portrait;
    image.scale.set(Math.max(width / image.texture.width, height / image.texture.height));
    image.position.set(width / 2, height / 2);
    this.#hud.layout(hud);
    this.#board.layout(board, this.#logic.state);
  };

  destroy() {
    window.removeEventListener('resize', this.#resize);
    this.#drawCall?.kill();
    this.#board.clear();
    this.#hud.destroy();
    this.#audio.destroy();
    this.#app.destroy(true, { children: true });
  }
}
