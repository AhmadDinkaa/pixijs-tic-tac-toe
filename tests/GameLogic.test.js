import test from 'node:test';
import assert from 'node:assert/strict';
import { GameLogic } from '../src/game/GameLogic.js';

test('initial state', () => {
  const logic = new GameLogic();
  assert.deepEqual(logic.state, {
    board: Array(9).fill(''),
    player: 'X',
    scores: { X: 0, O: 0, draws: 0 },
    outcome: null,
    winningCombo: null,
  });
});

test('alternates X and O on valid moves', () => {
  const logic = new GameLogic();
  assert.equal(logic.move(0), true);
  assert.equal(logic.state.board[0], 'X');
  assert.equal(logic.state.player, 'O');

  assert.equal(logic.move(4), true);
  assert.equal(logic.state.board[4], 'O');
  assert.equal(logic.state.player, 'X');
});

test('rejects move on occupied cell', () => {
  const logic = new GameLogic();
  assert.equal(logic.move(0), true);
  assert.equal(logic.move(0), false);
  assert.equal(logic.state.board[0], 'X');
  assert.equal(logic.state.player, 'O');
});

test('rejects invalid cell indices', () => {
  const logic = new GameLogic();
  assert.equal(logic.move(-1), false);
  assert.equal(logic.move(9), false);
  assert.equal(logic.move(1.5), false);
  assert.equal(logic.move('0'), false);
  assert.equal(logic.state.player, 'X');
});

const WINNING_COMBOS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

for (const combo of WINNING_COMBOS) {
  test(`detects X win for combo [${combo.join(', ')}]`, () => {
    const logic = new GameLogic();
    const otherCells = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => !combo.includes(i));
    // Play X on combo[0], O on other[0], X on combo[1], O on other[1], X on combo[2]
    assert.equal(logic.move(combo[0]), true);
    assert.equal(logic.move(otherCells[0]), true);
    assert.equal(logic.move(combo[1]), true);
    assert.equal(logic.move(otherCells[1]), true);
    assert.equal(logic.move(combo[2]), true);

    assert.equal(logic.state.outcome, 'X');
    assert.deepEqual(logic.state.winningCombo, combo);
    assert.deepEqual(logic.state.scores, { X: 1, O: 0, draws: 0 });
  });

  test(`detects O win for combo [${combo.join(', ')}]`, () => {
    const logic = new GameLogic();
    const otherCells = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => !combo.includes(i));
    // X plays 3 non-winning cells (other[0], other[1], other[2]), O plays combo
    // Note: ensure X doesn't accidentally win on otherCells[0..2]
    // Pick 3 cells for X that don't form a winning line
    const safeX = [];
    for (const c of otherCells) {
      safeX.push(c);
      if (safeX.length === 3) {
        const formsWin = WINNING_COMBOS.some(line => line.every(i => safeX.includes(i)));
        if (formsWin) safeX.pop();
        else break;
      }
    }
    assert.equal(logic.move(safeX[0]), true);
    assert.equal(logic.move(combo[0]), true);
    assert.equal(logic.move(safeX[1]), true);
    assert.equal(logic.move(combo[1]), true);
    assert.equal(logic.move(safeX[2]), true);
    assert.equal(logic.move(combo[2]), true);

    assert.equal(logic.state.outcome, 'O');
    assert.deepEqual(logic.state.winningCombo, combo);
    assert.deepEqual(logic.state.scores, { X: 0, O: 1, draws: 0 });
  });
}

test('rejects moves after round ends and does not double-count score', () => {
  const logic = new GameLogic();
  logic.move(0);
  logic.move(3);
  logic.move(1);
  logic.move(4);
  logic.move(2); // X wins

  assert.equal(logic.move(5), false);
  assert.deepEqual(logic.state.scores, { X: 1, O: 0, draws: 0 });
});

test('detects draw when board is full without winner', () => {
  const logic = new GameLogic();
  // X O X
  // X O O
  // O X X
  const moves = [0, 1, 2, 4, 3, 5, 7, 6, 8];
  for (const idx of moves) {
    assert.equal(logic.move(idx), true);
  }
  assert.equal(logic.state.outcome, 'draws');
  assert.equal(logic.state.winningCombo, null);
  assert.deepEqual(logic.state.scores, { X: 0, O: 0, draws: 1 });
});

test('win takes priority over draw on the 9th move', () => {
  const logic = new GameLogic();
  // X O X
  // O X O
  // O X X  -> X wins on 9th move (index 8, diagonal 0-4-8)
  const moves = [0, 1, 2, 3, 4, 5, 7, 6, 8];
  for (const idx of moves) {
    assert.equal(logic.move(idx), true);
  }
  assert.equal(logic.state.outcome, 'X');
  assert.deepEqual(logic.state.winningCombo, [0, 4, 8]);
  assert.deepEqual(logic.state.scores, { X: 1, O: 0, draws: 0 });
});

test('reset clears board and outcome while preserving scores', () => {
  const logic = new GameLogic();
  logic.move(0);
  logic.move(3);
  logic.move(1);
  logic.move(4);
  logic.move(2); // X wins

  logic.reset();
  assert.deepEqual(logic.state, {
    board: Array(9).fill(''),
    player: 'X',
    scores: { X: 1, O: 0, draws: 0 },
    outcome: null,
    winningCombo: null,
  });
});

test('mutating returned state does not affect internal state', () => {
  const logic = new GameLogic();
  logic.move(0);
  const snapshot = logic.state;
  snapshot.board[0] = 'O';
  snapshot.scores.X = 999;
  snapshot.player = 'O';

  assert.equal(logic.state.board[0], 'X');
  assert.equal(logic.state.scores.X, 0);
  assert.equal(logic.state.player, 'O');
});
