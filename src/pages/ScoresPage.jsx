import { useEffect, useState } from 'react';
import axios from 'axios';

function ScoresPage() {
  const [scores, setScores] = useState([]);

  useEffect(() => {
    axios.get('/api/highscore').then((response) => setScores(response.data)).catch(() => setScores([]));
  }, []);

  return (
    <section className="card">
      <h2>High Scores</h2>
      <table className="score-table">
        <thead>
          <tr>
            <th>Username</th>
            <th>Games Won</th>
          </tr>
        </thead>
        <tbody>
          {scores.length ? scores.map((item) => (
            <tr key={item.username}>
              <td>{item.username}</td>
              <td>{item.wins}</td>
            </tr>
          )) : (
            <tr>
              <td colSpan="2">No wins yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}

export default ScoresPage;
