import * as PIXI from 'pixi.js';

const images = {
  landscape: 'HorizontalBg_Tic-Tac-Toe.webp',
  portrait: 'VerticalBg_Tic-Tac-Toe.webp',
  title: 'Title-minimalism.webp',
  'TURN: X': 'Turn-X.webp',
  'TURN: O': 'Turn-O.webp',
  scoreX: 'Score-X.webp',
  scoreDraw: 'DrawScore.webp',
  scoreO: 'Score-O.webp',
  round: 'New_round.webp',
  sound: 'SoundButton.webp',
  'PLAYER X WINS!': 'X-wins.webp',
  'PLAYER O WINS!': 'O-wins.webp',
  'DRAW!': 'Draw.webp',
};

export async function loadTextures(onProgress) {
  const entries = Object.entries(images);
  let loaded = 0;
  return Object.fromEntries(await Promise.all(
    entries.map(async ([name, file]) => {
      const texture = await PIXI.Assets.load(import.meta.env.BASE_URL + 'images/' + file);
      loaded += 1;
      onProgress?.(loaded / entries.length);
      return [name, texture];
    })
  ));
}

export function sprite(texture) {
  const item = new PIXI.Sprite(texture);
  item.anchor.set(0.5);
  return item;
}
