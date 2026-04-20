import mongoose from 'mongoose';

const progressSchema = new mongoose.Schema({
  username: { type: String, required: true },
  board: { type: [[Number]], required: true },
  seconds: { type: Number, default: 0 },
  complete: { type: Boolean, default: false },
  completedAt: { type: Date, default: null },
}, { _id: false });

const sudokuGameSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  difficulty: { type: String, enum: ['EASY', 'NORMAL'], required: true },
  createdBy: { type: String, required: true },
  initialBoard: { type: [[Number]], required: true },
  solvedBoard: { type: [[Number]], required: true },
  boxRows: { type: Number, required: true },
  boxCols: { type: Number, required: true },
  progress: { type: [progressSchema], default: [] },
}, { timestamps: true });

export default mongoose.models.SudokuGame || mongoose.model('SudokuGame', sudokuGameSchema);
