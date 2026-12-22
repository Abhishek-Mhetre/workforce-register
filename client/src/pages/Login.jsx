import { useState } from 'react';
import { api } from '../api.jsx';

export default function Login({ onLogin }) {
  const [error, setError] = useState('');
  const submit = async e => {
    e.preventDefault();
    try { onLogin(await api('/login', 'POST', Object.fromEntries(new FormData(e.target)))); }
    catch (err) { setError(err.message); }
  };
  return <main className="login"><form onSubmit={submit}>
    <h1>Workforce Register</h1>
    <p>Admins and labours sign in here.</p>
    <label>Worker ID<input name="workerId" required autoFocus /></label>
    <label>Password<input name="password" type="password" required /></label>
    {error && <p role="alert" className="error">{error}</p>}
    <button>Sign in</button>
  </form></main>;
}
