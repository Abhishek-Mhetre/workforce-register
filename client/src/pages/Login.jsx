import { useState } from 'react';
import { api } from '../api.jsx';

// Original drawing, used until you add client/public/workers.jpg
const Worker = ({ x, shirt, vest }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M30 260h24l6 110H42l-4-80-6 80H14l4-110z" fill="#26324d" />
    <path d="M8 150q28-18 56 0l4 112H4z" fill={shirt} />
    <path d="M14 150l16-6 6 30 6-30 16 6 3 100H11z" fill={vest} />
    <path d="M11 208h50v10H11z" fill="#fff" />
    <circle cx="36" cy="112" r="23" fill="#c98d67" />
    <path d="M9 104q2-38 27-38t27 38z" fill="#ffc21c" /><path d="M5 102h62v8H5z" fill="#f2a900" />
  </g>
);
const Scene = () => (
  <svg viewBox="0 0 440 400" role="img" aria-label="Industrial workers at a construction site">
    <g stroke="#f59e42" strokeWidth="7" fill="none">
      <path d="M70 370V30h250M70 80l50-50M250 30v90" /><path d="M300 370V150h110v220M300 220h110M300 295h110M300 150l110 70" />
    </g>
    <rect className="load" x="225" y="120" width="50" height="34" rx="4" fill="#e4572e" />
    <Worker x={90} shirt="#3b82f6" vest="#ff8a3d" /><Worker x={185} shirt="#26324d" vest="#c6e548" /><Worker x={280} shirt="#e4572e" vest="#ffc21c" />
    <path d="M20 370h400" stroke="#26324d" strokeWidth="5" />
  </svg>
);

export default function Login({ onLogin }) {
  const [role, setRole] = useState('labour');
  const [error, setError] = useState('');
  const [help, setHelp] = useState(false);
  const [busy, setBusy] = useState(false);
  const [photo, setPhoto] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      const user = await api('/login', 'POST', Object.fromEntries(new FormData(e.target)));
      if (user.role !== role) throw new Error(`This is not ${role === 'admin' ? 'an admin' : 'a labour'} account. Change "Login as".`);
      onLogin(user);
    } catch (err) { setError(err.message); setBusy(false); }
  };

  return <main className="login">
    <div className="login-card">
      <form onSubmit={submit}>
        <h1>Workforce</h1>
        <div className="avatar" aria-hidden="true">👷</div>
        <div className="login-row">
          <h2>Sign in</h2>
          <span>Login as:</span>
          {['labour', 'admin'].map(r => <button type="button" key={r} className="role" aria-pressed={role === r}
            onClick={() => { setRole(r); setError(''); }}>{r === 'admin' ? 'Admin' : 'Labour'}</button>)}
        </div>
        <label className="field"><span aria-hidden="true">👤</span><input name="workerId" placeholder="Worker ID" aria-label="Worker ID" required autoFocus /></label>
        <label className="field"><span aria-hidden="true">🔒</span><input name="password" type="password" placeholder="Password" aria-label="Password" required /></label>
        {error && <p role="alert" className="error">{error}</p>}
        <button className="signin" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <button type="button" className="forgot" onClick={() => setHelp(!help)}>Forgot password?</button>
        {help && <p className="note">{role === 'admin' ? 'Contact whoever set up the system.' : 'Ask your admin to set a new password for you.'}</p>}
      </form>
      <aside>
        {!photo && <Scene />}
        <img src="/workers.jpg" alt="Industrial workers" hidden={!photo} onLoad={() => setPhoto(true)} />
      </aside>
    </div>
  </main>;
}
