// HUD coordinates use a 320-unit design width. Portrait inserts the board
// between the status panel and the score cards.
export const layouts = {
  landscape: {
    hudFraction: 0.45, heightFraction: 1, maxScale: 1.45, height: 356,
    titleWidth: 310, titleY: 63, statusY: 151, scoreY: 230,
    roundWidth: 242, roundY: 314,
  },
  portrait: {
    hudFraction: 1, heightFraction: 0.46, maxScale: 1.3, height: 324,
    titleWidth: 304, titleY: 52, statusY: 132, boardTop: 182,
    scoreY: 222, roundWidth: 218, roundY: 288,
  },
};

export const STATUS_TRANSFORMS = {
  'TURN: X': { width: 258, scaleX: 0.9749, scaleY: 0.9386, offsetX: -0.6, offsetY: -0.28 },
  'TURN: O': { width: 258, scaleX: 1, scaleY: 1, offsetX: 0, offsetY: 0 },
  'DRAW!': { width: 300, scaleX: 1, scaleY: 1, offsetX: 0, offsetY: 0 },
  'PLAYER X WINS!': { width: 310, scaleX: 1, scaleY: 1, offsetX: 2, offsetY: 0 },
  'PLAYER O WINS!': { width: 310, scaleX: 1, scaleY: 1, offsetX: 2, offsetY: 0 },
};
