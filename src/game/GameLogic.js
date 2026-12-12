const winningCombinations = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export class GameLogic {
  #board = Array(9).fill('');
  #player = 'X';
  #scores = { X: 0, O: 0, draws: 0 };
  #outcome = null;
  #winningCombo = null;

  get state() {
    return {
      board: [...this.#board],
      player: this.#player,
      scores: { ...this.#scores },
      outcome: this.#outcome,
      winningCombo: this.#winningCombo?.slice() ?? null,
    };
  }

  move(index) {
    if (!Number.isInteger(index) || index < 0 || index > 8) return false;
    if (this.#outcome || this.#board[index] !== '') return false;

    this.#board[index] = this.#player;
    this.#winningCombo = winningCombinations.find(line =>
      line.every(i => this.#board[i] === this.#player)
    ) ?? null;

    if (this.#winningCombo) {
      this.#outcome = this.#player;
    } else if (!this.#board.includes('')) {
      this.#outcome = 'draws';
    } else {
      this.#player = this.#player === 'X' ? 'O' : 'X';
    }

    if (this.#outcome) this.#scores[this.#outcome]++;
    return true;
  }

  reset() {
    this.#board.fill('');
    this.#player = 'X';
    this.#outcome = null;
    this.#winningCombo = null;
  }
}
