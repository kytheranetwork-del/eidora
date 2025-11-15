export const createEmptyBoard = (rows, cols) => {
  return Array.from({ length: rows }, () => Array(cols).fill(0));
};

const TETROMINOS = {
  I: {
    matrix: [
      [1, 1, 1, 1]
    ],
    color: "cyan"
  },
  O: {
    matrix: [
      [1, 1],
      [1, 1]
    ],
    color: "yellow"
  },
  T: {
    matrix: [
      [0, 1, 0],
      [1, 1, 1]
    ],
    color: "purple"
  },
  L: {
    matrix: [
      [1, 0, 0],
      [1, 1, 1]
    ],
    color: "orange"
  },
  J: {
    matrix: [
      [0, 0, 1],
      [1, 1, 1]
    ],
    color: "blue"
  },
  S: {
    matrix: [
      [0, 1, 1],
      [1, 1, 0]
    ],
    color: "green"
  },
  Z: {
    matrix: [
      [1, 1, 0],
      [0, 1, 1]
    ],
    color: "red"
  }
};

export const randomTetromino = () => {
  const keys = Object.keys(TETROMINOS);
  const key = keys[Math.floor(Math.random() * keys.length)];
  return JSON.parse(JSON.stringify(TETROMINOS[key]));
};

// Çarpma kontrolü
export const checkCollision = (board, shape, row, col) => {
  for (let r = 0; r < shape.matrix.length; r++) {
    for (let c = 0; c < shape.matrix[r].length; c++) {
      if (shape.matrix[r][c] !== 0) {
        const newR = row + r;
        const newC = col + c;

        if (
          newR >= board.length ||
          newC < 0 ||
          newC >= board[0].length ||
          (newR >= 0 && board[newR][newC] !== 0)
        ) {
          return true;
        }
      }
    }
  }
  return false;
};

// DÖNME
export const rotate = (shape) => {
  const rotated = {};
  rotated.color = shape.color;
  rotated.matrix = shape.matrix[0].map((_, i) =>
    shape.matrix.map(row => row[i]).reverse()
  );

  return rotated;
};
