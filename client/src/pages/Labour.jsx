import { useState } from 'react';
import { api, useData, Table, today } from '../api.jsx';

export default function Labour() {
  const { data, error, reload } = useData('/me');
  const [msg, setMsg] = useState('');
  if (error) return <main><p className="error">{error}</p></main>;
  if (!data) return <main><p>Loading…</p></main>;
  const p = data.profile;
  const apply = async e => {
    e.preventDefault();
    const form = e.target;
    try { await api('/me/leaves', 'POST', Object.fromEntries(new FormData(form))); form.reset(); setMsg('Leave request sent'); reload(); }
    catch (err) { setMsg(err.message); }
  };
  return <main>
    <h2>Welcome, {p.name}</h2>
    <p>{p.workerId}, {p.department}. Joined {p.joiningDate}. Daily wage ₹{p.dailyWage}. Total earned ₹{data.attendance.reduce((t, a) => t + a.wage, 0)}.</p>
    <h3>Apply for leave</h3>
    <form className="grid" onSubmit={apply}>
      <label>From<input type="date" name="from" min={today()} required /></label>
      <label>To<input type="date" name="to" min={today()} required /></label>
      <label>Reason<input name="reason" required /></label>
      <button>Send request</button>
    </form>
    {msg && <p role="status" className="note">{msg}</p>}
    <h3>My leave requests</h3><Table head={['From', 'To', 'Reason', 'Status']} rows={data.leaves.map(l => [l.from, l.to, l.reason, l.status])} />
    <h3>My attendance</h3><Table head={['Date', 'Status', 'Wage']} rows={data.attendance.map(a => [a.date, a.status, '₹' + a.wage])} />
    <h3>My work audits</h3><Table head={['Date', 'Task', 'Rating', 'Remarks']} rows={data.audits.map(a => [a.date, a.task, a.rating, a.remarks])} />
  </main>;
}
