import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import Login from './pages/Login.jsx';
import Admin from './pages/Admin.jsx';
import Labour from './pages/Labour.jsx';
import './style.css';

function App() {
  const [user, setUser] = useState(() => JSON.parse(sessionStorage.getItem('user') || 'null'));
  const login = u => { sessionStorage.setItem('user', JSON.stringify(u)); setUser(u); history.replaceState(null, '', u.role === 'admin' ? '/admin' : '/labour'); };
  const logout = () => { sessionStorage.clear(); setUser(null); history.replaceState(null, '', '/'); };
  if (!user) return <Login onLogin={login} />;
  const Page = user.role === 'admin' ? Admin : Labour;
  return <><header><strong>Workforce Register</strong><span>{user.name}</span><button onClick={logout}>Sign out</button></header><Page logout={logout} /></>;
}
createRoot(document.getElementById('root')).render(<App />);
