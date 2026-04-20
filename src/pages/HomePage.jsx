import { Link } from 'react-router-dom';

function HomePage() {
  return (
    <section className="card home">
      <h2>Welcome to Sudoku</h2>
      <p>Practice easy and normal Sudoku puzzles, save your progress, and compete on the high score board.</p>
      <div className="home-links">
        <Link className="button-link" to="/games">Play Game</Link>
        <Link className="button-link secondary" to="/rules">View Rules</Link>
      </div>
    </section>
  );
}

export default HomePage;
