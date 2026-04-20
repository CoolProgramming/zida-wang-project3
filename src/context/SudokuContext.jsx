import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { buildFixedCells, cloneBoard, createConflictMap, formatSeconds, isSolvedBoard } from '../utils/sudoku.js';
import { useAuth } from './AuthContext.jsx';

const SudokuContext = createContext();

const EMPTY_GAME = {
  id: null,
  name: '',
  difficulty: '',
  createdBy: '',
  createdAt: null,
  board: [],
  initialBoard: [],
  solvedBoard: [],
  fixedCells: [],
  boxRows: 0,
  boxCols: 0,
  selectedCell: null,
  seconds: 0,
  complete: false,
  message: '',
};

export function SudokuProvider({ children }) {
  const { user } = useAuth();
  const [game, setGame] = useState(EMPTY_GAME);
  const [loadingGame, setLoadingGame] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      setGame((prev) => ({ ...prev, selectedCell: null }));
    }
  }, [user]);

  useEffect(() => {
    if (!game.id || game.complete || !user) return undefined;
    const timer = setInterval(() => {
      setGame((prev) => ({ ...prev, seconds: prev.seconds + 1 }));
    }, 1000);
    return () => clearInterval(timer);
  }, [game.id, game.complete, user]);

  async function loadGame(gameId) {
    setLoadingGame(true);
    try {
      const response = await axios.get(`/api/sudoku/${gameId}`);
      const data = response.data;
      setGame({
        ...EMPTY_GAME,
        ...data,
        board: cloneBoard(data.board),
        initialBoard: cloneBoard(data.initialBoard),
        solvedBoard: cloneBoard(data.solvedBoard),
        fixedCells: buildFixedCells(data.initialBoard),
        message: data.complete ? 'You already completed this game.' : '',
      });
    } finally {
      setLoadingGame(false);
    }
  }

  function selectCell(row, col) {
    if (!user) return;
    setGame((prev) => ({ ...prev, selectedCell: { row, col } }));
  }

  function updateCell(row, col, inputValue) {
    if (!user) return;
    setGame((prev) => {
      if (!prev.id || prev.complete) return prev;
      if (prev.fixedCells[row][col]) return prev;
      const trimmed = inputValue.trim();
      let nextValue = 0;
      const maxValue = prev.board.length;
      if (trimmed === '') nextValue = 0;
      else if (/^\d+$/.test(trimmed)) {
        const parsed = Number(trimmed);
        if (parsed < 1 || parsed > maxValue) return prev;
        nextValue = parsed;
      } else return prev;
      const nextBoard = cloneBoard(prev.board);
      nextBoard[row][col] = nextValue;
      const done = isSolvedBoard(nextBoard, prev.solvedBoard);
      return {
        ...prev,
        board: nextBoard,
        selectedCell: { row, col },
        complete: done,
        message: done ? 'Congratulations! You solved the puzzle.' : '',
      };
    });
  }

  async function saveProgress({ reset = false } = {}) {
    if (!user || !game.id || saving) return;
    setSaving(true);
    try {
      const payload = reset ? { reset: true } : { board: game.board, seconds: game.seconds };
      const response = await axios.put(`/api/sudoku/${game.id}`, payload);
      const data = response.data;
      setGame((prev) => ({
        ...prev,
        ...data,
        board: cloneBoard(data.board),
        initialBoard: cloneBoard(data.initialBoard),
        solvedBoard: cloneBoard(data.solvedBoard),
        fixedCells: buildFixedCells(data.initialBoard),
        message: data.complete ? 'Congratulations! You solved the puzzle.' : '',
      }));
    } finally {
      setSaving(false);
    }
  }

  async function resetGame() {
    await saveProgress({ reset: true });
  }

  const conflicts = useMemo(() => {
    if (!game.board.length) return [];
    return createConflictMap(game.board, game.boxRows, game.boxCols);
  }, [game.board, game.boxRows, game.boxCols]);

  return (
    <SudokuContext.Provider value={{
      ...game,
      conflicts,
      timerLabel: formatSeconds(game.seconds),
      loadingGame,
      saving,
      loadGame,
      selectCell,
      updateCell,
      saveProgress,
      resetGame,
    }}>
      {children}
    </SudokuContext.Provider>
  );
}

export function useSudoku() {
  return useContext(SudokuContext);
}
