import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import GameToolbar from '../components/GameToolbar.jsx';
import SudokuBoard from '../components/SudokuBoard.jsx';
import { useSudoku } from '../context/SudokuContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function GamePage() {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    name,
    difficulty,
    createdBy,
    complete,
    message,
    timerLabel,
    loadingGame,
    saving,
    loadGame,
    saveProgress,
    resetGame,
  } = useSudoku();
  const [highscores, setHighscores] = useState([]);

  useEffect(() => {
    loadGame(gameId);
    axios.get(`/api/highscore/${gameId}`).then((response) => setHighscores(response.data)).catch(() => setHighscores([]));
  }, [gameId]);

  async function handleDelete() {
    if (!window.confirm('Delete this game?')) return;
    try {
      await axios.delete(`/api/sudoku/${gameId}`);
      navigate('/games');
    } catch (err) {
      alert(err.response?.data?.error || 'Unable to delete game.');
    }
  }

  if (loadingGame) return <section className="card"><p>Loading game...</p></section>;

  return (
    <section className="card">
      <GameToolbar
        title={`${name} (${difficulty})`}
        timerLabel={timerLabel}
        message={message}
        onSave={saveProgress}
        onReset={resetGame}
        onDelete={handleDelete}
        canDelete={Boolean(user && createdBy === user.username)}
        saving={saving}
      />
      <p className="muted">Created by: {createdBy}</p>
      <SudokuBoard />
      <div className="game-footer">
        {user && !complete && <button type="button" onClick={saveProgress}>Save Current Board</button>}
        {!user && <p className="muted">Logged-out users can view games but cannot interact with them.</p>}
      </div>
      <section className="score-section">
        <h3>Game Winners</h3>
        {highscores.length ? (
          <ul className="simple-list">
            {highscores.map((entry) => (
              <li key={`${entry.username}-${entry.completedAt || entry.seconds}`}>{entry.username} - {entry.seconds}s</li>
            ))}
          </ul>
        ) : (
          <p className="muted">No one has completed this game yet.</p>
        )}
      </section>
    </section>
  );
}

export default GamePage;
