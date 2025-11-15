import { useState, useEffect, useCallback } from "react";
import "./App.css";

const ROWS = 20;
const COLS = 10;

// 7 Tetris taşı
const TETROMINOS = {
  I: {
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    color: "#00f0f0",
  },
  O: {
    shape: [
      [1, 1],
      [1, 1],
    ],
    color: "#f0f000",
  },
  T: {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: "#a000f0",
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: "#f0a000",
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: "#0000f0",
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
    color: "#00f000",
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
    color: "#f00000",
  },
};

const createEmptyBoard = () =>
  Array.from({ length: ROWS }, () => Array(COLS).fill(0));

const getRandomTetromino = () => {
  const keys = Object.keys(TETROMINOS);
  const key = keys[Math.floor(Math.random() * keys.length)];
  const tet = TETROMINOS[key];
  return {
    shape: tet.shape.map((row) => [...row]),
    color: tet.color,
  };
};

const rotateMatrix = (matrix) => {
  return matrix[0].map((_, x) => matrix.map((row) => row[x]).reverse());
};

const checkCollision = (board, tetromino, pos) => {
  const { shape } = tetromino;
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (shape[y][x]) {
        const newY = pos.y + y;
        const newX = pos.x + x;

        if (
          newX < 0 ||
          newX >= COLS ||
          newY >= ROWS ||
          (newY >= 0 && board[newY][newX] !== 0)
        ) {
          return true;
        }
      }
    }
  }
  return false;
};

function App() {
  const [board, setBoard] = useState(() => createEmptyBoard());
  const [current, setCurrent] = useState(() => getRandomTetromino());
  const [pos, setPos] = useState({ x: 3, y: 0 });
  const [next, setNext] = useState(() => getRandomTetromino());

  const [score, setScore] = useState(0);
  const [lines, setLines] = useState(0);
  const [level, setLevel] = useState(1);

  const [isRunning, setIsRunning] = useState(true);
  const [isGameOver, setIsGameOver] = useState(false);
  const [dropTime, setDropTime] = useState(600);

  // Hız arttır (level'e göre)
  useEffect(() => {
    const speed = Math.max(80, 600 - (level - 1) * 70);
    setDropTime(speed);
  }, [level]);

  // GHOST shadow pozisyonu
  const getGhostPosition = () => {
    let ghostY = pos.y;
    while (!checkCollision(board, current, { x: pos.x, y: ghostY + 1 })) {
      ghostY++;
    }
    return { x: pos.x, y: ghostY };
  };

  // Gösterilecek board
  const mergedBoard = useCallback(() => {
    const newBoard = board.map((row) => [...row]);

    const ghostPos = getGhostPosition();

    // GHOST çizimi
    current.shape.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell) {
          const gy = ghostPos.y + y;
          const gx = ghostPos.x + x;
          if (
            gy >= 0 &&
            gy < ROWS &&
            gx >= 0 &&
            gx < COLS &&
            newBoard[gy][gx] === 0
          ) {
            newBoard[gy][gx] = "ghost";
          }
        }
      });
    });

    // Asıl taş
    current.shape.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell) {
          const ny = pos.y + y;
          const nx = pos.x + x;
          if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS) {
            newBoard[ny][nx] = current.color;
          }
        }
      });
    });

    return newBoard;
  }, [board, current, pos]);

  const clearLines = (newBoard) => {
    let cleared = 0;
    for (let y = ROWS - 1; y >= 0; ) {
      if (newBoard[y].every((cell) => cell !== 0)) {
        newBoard.splice(y, 1);
        newBoard.unshift(Array(COLS).fill(0));
        cleared++;
      } else {
        y--;
      }
    }

    if (cleared > 0) {
      const points = [0, 100, 300, 500, 800];
      setScore((s) => s + points[cleared] * level);
      setLines((l) => l + cleared);
      setLevel((l) => 1 + Math.floor((lines + cleared) / 10));
    }

    return newBoard;
  };

  const spawnNewPiece = useCallback(
    (newBoard) => {
      const newCurrent = next;
      const newNext = getRandomTetromino();
      const startPos = { x: 3, y: 0 };

      if (checkCollision(newBoard, newCurrent, startPos)) {
        setIsGameOver(true);
        setIsRunning(false);
      } else {
        setCurrent(newCurrent);
        setNext(newNext);
        setPos(startPos);
      }
    },
    [next]
  );

  const tick = useCallback(() => {
    if (!isRunning || isGameOver) return;

    const newPos = { x: pos.x, y: pos.y + 1 };
    if (!checkCollision(board, current, newPos)) {
      setPos(newPos);
    } else {
      const newBoard = board.map((row) => [...row]);
      current.shape.forEach((row, y) =>
        row.forEach((cell, x) => {
          if (cell) {
            const ny = pos.y + y;
            const nx = pos.x + x;
            if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS) {
              newBoard[ny][nx] = current.color;
            }
          }
        })
      );

      const cleared = clearLines(newBoard);
      setBoard(cleared);
      spawnNewPiece(cleared);
    }
  }, [board, current, pos, isRunning, isGameOver, level, spawnNewPiece]);

  useEffect(() => {
    if (!isRunning || isGameOver) return;
    const id = setInterval(tick, dropTime);
    return () => clearInterval(id);
  }, [tick, dropTime, isRunning, isGameOver]);

  // HARD DROP – SPACE
  const hardDrop = () => {
    if (isGameOver || !isRunning) return;

    let newY = pos.y;
    while (!checkCollision(board, current, { x: pos.x, y: newY + 1 })) {
      newY++;
    }
    setPos({ x: pos.x, y: newY });
    tick();
  };

  // Kontroller
  const handleKeyDown = useCallback(
    (e) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key))
        e.preventDefault();

      if (e.key === "p" || e.key === "P") {
        setIsRunning((r) => !r);
        return;
      }

      if (e.key === "r" || e.key === "R") {
        window.location.reload();
        return;
      }

      if (isGameOver || !isRunning) return;

      switch (e.key) {
        case "ArrowLeft":
          !checkCollision(board, current, { x: pos.x - 1, y: pos.y }) &&
            setPos({ ...pos, x: pos.x - 1 });
          break;
        case "ArrowRight":
          !checkCollision(board, current, { x: pos.x + 1, y: pos.y }) &&
            setPos({ ...pos, x: pos.x + 1 });
          break;
        case "ArrowDown":
          !checkCollision(board, current, { x: pos.x, y: pos.y + 1 }) &&
            setPos({ ...pos, y: pos.y + 1 });
          setScore((s) => s + 1);
          break;
        case "ArrowUp":
          const rotated = rotateMatrix(current.shape);
          const rotatedTet = { ...current, shape: rotated };
          !checkCollision(board, rotatedTet, pos) && setCurrent(rotatedTet);
          break;

        case " ":
          hardDrop();
          break;

case " ":
case "Space":
case "Spacebar":
case "SpaceBar":
  hardDrop();
  break;
        default:
          break;
      }
    },
    [board, current, pos, isRunning, isGameOver]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const displayBoard = mergedBoard();

  return (
    <div className="app">
 

      <div className="game-layout">
        <div className="board-wrapper">
          <div className="board">
            {displayBoard.map((row, y) => (
              <div className="row" key={y}>
                {row.map((cell, x) => (
                  <div
                    key={x}
                    className="cell"
                    data-ghost={cell === "ghost"}
                    style={{
                      backgroundColor:
                        cell === "ghost"
                          ? "rgba(255,255,255,0.12)"
                          : cell || "#000",
                    }}
                  />
                ))}
              </div>
            ))}
          </div>

          {isGameOver && (
            <div className="overlay">
              <div className="overlay-box">
                <h2>GAME OVER</h2>
                <p>Skor: {score}</p>
                <button onClick={() => window.location.reload()}>
                  START
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="side-panel">



          <div className="panel"><h2> ...         EIDORA TETRIS    ...      </h2></div>

          //<div className="panel"><h2>Skor</h2><div className="panel-value">{score}</div></div>

          <div className="panel"><h2>Level</h2><div className="panel-value">{level}</div></div>
          <div className="panel"><h2>Lines</h2><div className="panel-value">{lines}</div></div>

          <div className="panel"><h3>Next</h3> <div className="mini-board">
              {next.shape.map((row, y) => (
                <div className="mini-row" key={y}>
                  {row.map((cell, x) => (
                    <div
                      key={x}
                      className="mini-cell"
                      style={{ backgroundColor: cell ? next.color : "#111" }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="panel controls">
            <h3>Controls</h3>
            <ul>
              <li>⬅ ➡ : Move Left / Right</li>
    <li>⬆ : Rotate</li>
    <li>⬇ : Soft Drop</li>
    <li>Space : Hard Drop</li>
    <li>P : Pause / Resume</li>
    <li>R : Restart Game</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
