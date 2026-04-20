import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      setError('');
      await login(username, password);
      navigate('/games');
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to log in.');
    }
  }

  return (
    <div className="center-page">
      <section className="card form-card">
        <h2>Login</h2>
        <form onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Username</span>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} />
          </label>
          <label className="form-field">
            <span>Password</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p className="error-text">{error}</p>}
          <button type="submit" disabled={!username || !password}>Submit</button>
        </form>
        <p className="muted">Need an account? <Link to="/register">Register here</Link>.</p>
      </section>
    </div>
  );
}

export default LoginPage;
