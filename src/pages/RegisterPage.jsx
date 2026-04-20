import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [verifyPassword, setVerifyPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    if (password !== verifyPassword) {
      setError('Passwords do not match.');
      return;
    }
    try {
      setError('');
      await register(username, password);
      navigate('/games');
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to register.');
    }
  }

  return (
    <div className="center-page">
      <section className="card form-card">
        <h2>Register</h2>
        <form onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Username</span>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} />
          </label>
          <label className="form-field">
            <span>Password</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <label className="form-field">
            <span>Verify Password</span>
            <input type="password" value={verifyPassword} onChange={(e) => setVerifyPassword(e.target.value)} />
          </label>
          {error && <p className="error-text">{error}</p>}
          <button type="submit" disabled={!username || !password || !verifyPassword}>Submit</button>
        </form>
        <p className="muted">Already have an account? <Link to="/login">Login here</Link>.</p>
      </section>
    </div>
  );
}

export default RegisterPage;
