import { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function refreshAuth() {
    try {
      const response = await axios.get('/api/user/isLoggedIn');
      setUser({ username: response.data.username });
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshAuth();
  }, []);

  async function login(username, password) {
    const response = await axios.post('/api/user/login', { username, password });
    setUser({ username: response.data.username });
  }

  async function register(username, password) {
    const response = await axios.post('/api/user/register', { username, password });
    setUser({ username: response.data.username });
  }

  async function logout() {
    await axios.post('/api/user/logout');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
