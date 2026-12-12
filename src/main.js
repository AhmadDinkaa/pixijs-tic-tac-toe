import { Application } from 'pixi.js';
import { COLORS } from './config/theme.js';
import { Game } from './game/Game.js';
import { AudioManager } from './managers/AudioManager.js';
import { loadTextures } from './managers/assets.js';

const loader = document.getElementById('loader');
const loaderFill = document.getElementById('loader-fill');
const loaderText = document.getElementById('loader-text');

const app = new Application({
  resizeTo: window,
  backgroundColor: COLORS.background,
  antialias: true,
  resolution: Math.min(window.devicePixelRatio || 1, 2),
  autoDensity: true,
});
document.body.appendChild(app.view);

const audio = new AudioManager();
let game = null;

try {
  const textures = await loadTextures((progress) => {
    const pct = Math.round(progress * 100);
    if (loaderFill) loaderFill.style.width = `${pct}%`;
    if (loaderText) loaderText.textContent = `Loading ${pct}%`;
  });

  game = new Game(app, textures, audio);

  if (loader) {
    loader.classList.add('loader--hidden');
    loader.addEventListener('transitionend', () => loader.remove(), { once: true });
  }
} catch (error) {
  console.error('Failed to initialize game:', error);
  if (loaderText) {
    loaderText.textContent = 'Failed to load game assets. Please reload the page.';
    loaderText.classList.add('loader__text--error');
  }
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    game?.destroy();
  });
}
