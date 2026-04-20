import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function GamesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [games, setGames] = useState([]);
  const [error, setError] = useState('');

  async function loadGames() {
    try {
      const response = await axios.get('/api/sudoku');
      setGames(response.data);
    } catch {
      setGames([]);
    }
  }

  useEffect(() => {
    loadGames();
  }, []);

  async function createGame(difficulty) {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      setError('');
      const response = await axios.post('/api/sudoku', { difficulty });
      navigate(`/game/${response.data.gameId}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to create game.');
    }
  }

  return (
    <section className="card">
      <h2>Game Selection</h2>
      <div className="toolbar-buttons spacing-bottom">
        <button type="button" onClick={() => createGame('NORMAL')}>Create Normal Game</button>
        <button type="button" onClick={() => createGame('EASY')}>Create Easy Game</button>
      </div>
      {!user && <p className="muted">You can browse games while logged out, but you must log in to create or edit them.</p>}
      {error && <p className="error-text">{error}</p>}
      <div className="game-list column-list">
        {games.map((game) => (
          <article key={game.id} className="game-item">
            <h3>{game.name}</h3>
            <p>Difficulty: {game.difficulty}</p>
            <p>Created by: {game.createdBy}</p>
            <p>Created on: {new Date(game.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
            <Link className="button-link" to={`/game/${game.id}`}>Open Game</Link>
          </article>
        ))}
      </div>
    </section>
  );
}

export default GamesPage;
