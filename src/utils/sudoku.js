export function cloneBoard(board) {
  return board.map((row) => [...row]);
}

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function createEmptyBoard(size) {
  return Array.from({ length: size }, () => Array(size).fill(0));
}

export function getConfig(mode) {
  if (mode === 'easy' || mode === 'EASY') {
    return { mode: 'easy', size: 6, boxRows: 2, boxCols: 3, clues: 18 };
  }
  return { mode: 'normal', size: 9, boxRows: 3, boxCols: 3, clues: Math.floor(Math.random() * 3) + 28 };
}

export function isValidPlacement(board, row, col, value, boxRows, boxCols) {
  const size = board.length;
  for (let i = 0; i < size; i += 1) {
    if (i !== col && board[row][i] === value) return false;
    if (i !== row && board[i][col] === value) return false;
  }
  const startRow = Math.floor(row / boxRows) * boxRows;
  const startCol = Math.floor(col / boxCols) * boxCols;
  for (let r = startRow; r < startRow + boxRows; r += 1) {
    for (let c = startCol; c < startCol + boxCols; c += 1) {
      if ((r !== row || c !== col) && board[r][c] === value) return false;
    }
  }
  return true;
}

function fillBoard(board, boxRows, boxCols) {
  const size = board.length;
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (board[row][col] === 0) {
        const values = shuffle(Array.from({ length: size }, (_, index) => index + 1));
        for (const value of values) {
          if (isValidPlacement(board, row, col, value, boxRows, boxCols)) {
            board[row][col] = value;
            if (fillBoard(board, boxRows, boxCols)) return true;
            board[row][col] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

export function countSolutions(board, boxRows, boxCols, limit = 2) {
  const size = board.length;
  let count = 0;
  function search() {
    if (count >= limit) return;
    for (let row = 0; row < size; row += 1) {
      for (let col = 0; col < size; col += 1) {
        if (board[row][col] === 0) {
          for (let value = 1; value <= size; value += 1) {
            if (isValidPlacement(board, row, col, value, boxRows, boxCols)) {
              board[row][col] = value;
              search();
              board[row][col] = 0;
            }
          }
          return;
        }
      }
    }
    count += 1;
  }
  search();
  return count;
}

function generateSolvedBoard(size, boxRows, boxCols) {
  const board = createEmptyBoard(size);
  fillBoard(board, boxRows, boxCols);
  return board;
}

function buildPuzzleFromSolved(solvedBoard, clues, boxRows, boxCols) {
  const size = solvedBoard.length;
  const puzzle = cloneBoard(solvedBoard);
  const positions = [];
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) positions.push([row, col]);
  }
  const shuffled = shuffle(positions);
  let filled = size * size;
  for (const [row, col] of shuffled) {
    if (filled <= clues) break;
    const backup = puzzle[row][col];
    puzzle[row][col] = 0;
    const testBoard = cloneBoard(puzzle);
    const solutionCount = countSolutions(testBoard, boxRows, boxCols, 2);
    if (solutionCount !== 1) {
      puzzle[row][col] = backup;
    } else {
      filled -= 1;
    }
  }
  return puzzle;
}

export function buildFixedCells(board) {
  return board.map((row) => row.map((cell) => cell !== 0));
}

export function createPuzzleState(mode) {
  const config = getConfig(mode);
  const solvedBoard = generateSolvedBoard(config.size, config.boxRows, config.boxCols);
  const puzzleBoard = buildPuzzleFromSolved(solvedBoard, config.clues, config.boxRows, config.boxCols);
  return {
    mode: config.mode,
    size: config.size,
    boxRows: config.boxRows,
    boxCols: config.boxCols,
    board: cloneBoard(puzzleBoard),
    initialBoard: cloneBoard(puzzleBoard),
    solvedBoard,
    fixedCells: buildFixedCells(puzzleBoard),
  };
}

export function createConflictMap(board, boxRows, boxCols) {
  const size = board.length;
  const conflicts = Array.from({ length: size }, () => Array(size).fill(false));
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const value = board[row][col];
      if (value === 0) continue;
      if (!isValidPlacement(board, row, col, value, boxRows, boxCols)) conflicts[row][col] = true;
    }
  }
  return conflicts;
}

export function isSolvedBoard(board, solvedBoard) {
  for (let row = 0; row < board.length; row += 1) {
    for (let col = 0; col < board[row].length; col += 1) {
      if (board[row][col] !== solvedBoard[row][col]) return false;
    }
  }
  return true;
}

export function formatSeconds(seconds) {
  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0');
  const remain = String(seconds % 60).padStart(2, '0');
  return `${minutes}:${remain}`;
}
