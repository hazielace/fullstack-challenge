import { useState } from 'react';
import Login from './components/Login';
import Dashboard from './pages/Dashboard';
import './index.css';

export default function App() {
  // Protected route: check for token on every render
  const [authed, setAuthed] = useState(() => !!localStorage.getItem('jwt_token'));

  function handleLogin() {
    setAuthed(true);
  }

  function handleLogout() {
    localStorage.removeItem('jwt_token');
    setAuthed(false);
  }

  if (!authed) return <Login onLogin={handleLogin} />;
  return <Dashboard onLogout={handleLogout} />;
}
