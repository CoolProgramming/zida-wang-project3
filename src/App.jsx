import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { SudokuProvider } from './context/SudokuContext.jsx';
import HomePage from './pages/HomePage.jsx';
import GamesPage from './pages/GamesPage.jsx';
import GamePage from './pages/GamePage.jsx';
import RulesPage from './pages/RulesPage.jsx';
import ScoresPage from './pages/ScoresPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <SudokuProvider>
        <Router>
          <div className="app">
            <Navbar />
            <main className="page">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/games" element={<GamesPage />} />
                <Route path="/game/:gameId" element={<GamePage />} />
                <Route path="/rules" element={<RulesPage />} />
                <Route path="/scores" element={<ScoresPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
              </Routes>
            </main>
          </div>
        </Router>
      </SudokuProvider>
    </AuthProvider>
  );
}

export default App;
