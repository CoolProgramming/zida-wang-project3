import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import path from 'path';
import bcrypt from 'bcryptjs';
import User from './backend/models/User.js';
import SudokuGame from './backend/models/SudokuGame.js';
import { getUserFromRequest, requireUser, signUserCookie, clearUserCookie } from './backend/helpers/auth.js';
import { generateThreeWordName } from './backend/helpers/words.js';
import { createPuzzleState, cloneBoard, buildFixedCells, isSolvedBoard } from './src/utils/sudoku.js';

const app = express();
const PORT = process.env.PORT || 8000;
const MONGODB_URL = process.env.MONGODB_URL || 'mongodb://127.0.0.1:27017/sudoku_project3';

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

mongoose.connect(MONGODB_URL);
const db = mongoose.connection;
db.on('error', console.error.bind(console, 'Error connecting to MongoDB:'));
db.once('open', () => console.log('Connected to MongoDB'));

function formatGameSummary(game) {
  return {
    id: game._id,
    name: game.name,
    difficulty: game.difficulty,
    createdBy: game.createdBy,
    createdAt: game.createdAt,
  };
}

function getProgress(game, username) {
  if (!username) return null;
  return game.progress.find((entry) => entry.username === username) || null;
}

function buildGameResponse(game, username) {
  const progress = getProgress(game, username);
  const board = progress?.complete ? cloneBoard(game.solvedBoard) : cloneBoard(progress?.board || game.initialBoard);
  return {
    id: game._id,
    name: game.name,
    difficulty: game.difficulty,
    createdBy: game.createdBy,
    createdAt: game.createdAt,
    boxRows: game.boxRows,
    boxCols: game.boxCols,
    initialBoard: cloneBoard(game.initialBoard),
    solvedBoard: cloneBoard(game.solvedBoard),
    fixedCells: buildFixedCells(game.initialBoard),
    board,
    seconds: progress?.seconds || 0,
    complete: Boolean(progress?.complete),
  };
}

async function recomputeWins() {
  const games = await SudokuGame.find({}, 'progress').lean();
  const winsMap = new Map();
  for (const game of games) {
    for (const entry of game.progress || []) {
      if (entry.complete) winsMap.set(entry.username, (winsMap.get(entry.username) || 0) + 1);
    }
  }
  const users = await User.find({});
  for (const user of users) {
    user.wins = winsMap.get(user.username) || 0;
    await user.save();
  }
}

app.get('/api/user/isLoggedIn', (req, res) => {
  const user = getUserFromRequest(req);
  if (!user?.username) return res.status(401).json({ error: 'Not logged in.' });
  return res.json({ username: user.username });
});

app.post('/api/user/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password are required.' });
  const existing = await User.findOne({ username });
  if (existing) return res.status(409).json({ error: 'Username already exists.' });
  const passwordHash = await bcrypt.hash(password, 10);
  await User.create({ username, passwordHash, wins: 0 });
  signUserCookie(res, username);
  return res.status(201).json({ username });
});

app.post('/api/user/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password are required.' });
  const user = await User.findOne({ username });
  if (!user) return res.status(401).json({ error: 'Invalid username or password.' });
  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) return res.status(401).json({ error: 'Invalid username or password.' });
  signUserCookie(res, username);
  return res.json({ username });
});

app.post('/api/user/logout', (req, res) => {
  clearUserCookie(res);
  return res.json({ success: true });
});

app.get('/api/sudoku', async (req, res) => {
  const games = await SudokuGame.find({}).sort({ createdAt: -1 });
  return res.json(games.map(formatGameSummary));
});

app.post('/api/sudoku', requireUser, async (req, res) => {
  const difficulty = req.body.difficulty;
  if (!['EASY', 'NORMAL'].includes(difficulty)) {
    return res.status(400).json({ error: 'Difficulty must be EASY or NORMAL.' });
  }
  const puzzle = createPuzzleState(difficulty.toLowerCase());
  let name = generateThreeWordName();
  while (await SudokuGame.findOne({ name })) name = generateThreeWordName();
  const game = await SudokuGame.create({
    name,
    difficulty,
    createdBy: req.user.username,
    initialBoard: puzzle.initialBoard,
    solvedBoard: puzzle.solvedBoard,
    boxRows: puzzle.boxRows,
    boxCols: puzzle.boxCols,
  });
  return res.status(201).json({ gameId: game._id, name: game.name });
});

app.get('/api/sudoku/:gameId', async (req, res) => {
  const game = await SudokuGame.findById(req.params.gameId);
  if (!game) return res.status(404).json({ error: 'Game not found.' });
  const user = getUserFromRequest(req);
  return res.json(buildGameResponse(game, user?.username));
});

app.put('/api/sudoku/:gameId', requireUser, async (req, res) => {
  const game = await SudokuGame.findById(req.params.gameId);
  if (!game) return res.status(404).json({ error: 'Game not found.' });
  const { board, seconds = 0, reset = false } = req.body;
  let progress = getProgress(game, req.user.username);
  if (!progress) {
    progress = { username: req.user.username, board: cloneBoard(game.initialBoard), seconds: 0, complete: false, completedAt: null };
    game.progress.push(progress);
    progress = getProgress(game, req.user.username);
  }
  if (reset) {
    progress.board = cloneBoard(game.initialBoard);
    progress.seconds = 0;
    progress.complete = false;
    progress.completedAt = null;
  } else if (Array.isArray(board)) {
    progress.board = cloneBoard(board);
    progress.seconds = seconds;
    const justCompleted = !progress.complete && isSolvedBoard(board, game.solvedBoard);
    if (justCompleted) {
      progress.complete = true;
      progress.completedAt = new Date();
    }
  }
  await game.save();
  await recomputeWins();
  return res.json(buildGameResponse(game, req.user.username));
});

app.delete('/api/sudoku/:gameId', requireUser, async (req, res) => {
  const game = await SudokuGame.findById(req.params.gameId);
  if (!game) return res.status(404).json({ error: 'Game not found.' });
  if (game.createdBy !== req.user.username) return res.status(403).json({ error: 'Only the creator can delete this game.' });
  await SudokuGame.findByIdAndDelete(req.params.gameId);
  await recomputeWins();
  return res.json({ success: true });
});

app.get('/api/highscore', async (req, res) => {
  const users = await User.find({ wins: { $gt: 0 } }).sort({ wins: -1, username: 1 });
  return res.json(users.map((user) => ({ username: user.username, wins: user.wins })));
});

app.post('/api/highscore', requireUser, async (req, res) => {
  const { gameId } = req.body;
  if (!gameId) return res.status(400).json({ error: 'gameId is required.' });
  const game = await SudokuGame.findById(gameId);
  if (!game) return res.status(404).json({ error: 'Game not found.' });
  const progress = getProgress(game, req.user.username);
  if (!progress) return res.status(400).json({ error: 'No progress found for this user.' });
  progress.complete = true;
  progress.completedAt = progress.completedAt || new Date();
  progress.board = cloneBoard(game.solvedBoard);
  await game.save();
  await recomputeWins();
  return res.json({ success: true });
});

app.get('/api/highscore/:gameId', async (req, res) => {
  const game = await SudokuGame.findById(req.params.gameId);
  if (!game) return res.status(404).json({ error: 'Game not found.' });
  const results = (game.progress || [])
    .filter((entry) => entry.complete)
    .sort((a, b) => a.seconds - b.seconds || a.username.localeCompare(b.username))
    .map((entry) => ({ username: entry.username, seconds: entry.seconds, completedAt: entry.completedAt }));
  return res.json(results);
});

const frontendDir = path.join(path.resolve(), 'dist');
app.use(express.static(frontendDir));
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendDir, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Starting server now on port ${PORT}...`);
});
