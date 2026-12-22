import { useState } from 'react';
import { api, useData, Table, today } from '../api.jsx';
import Analysis from './Analysis.jsx';

const TABS = ['Analysis', 'Workers', 'Attendance', 'Leave requests', 'Work audits'];
const FIELDS = [['workerId', 'Worker ID'], ['name', 'Full name'], ['password', 'Password', 'password'], ['address', 'Address'],
  ['aadhaar', 'Aadhaar no.'], ['mobile', 'Mobile no.'], ['department', 'Department'], ['relativeName', 'Relative name'],
  ['relativeContact', 'Relative contact'], ['joiningDate', 'Joining date', 'date'], ['dailyWage', 'Daily wage (₹)', 'number']];

export default function Admin() {
  const [tab, setTab] = useState('Analysis');
  const [msg, setMsg] = useState('');
  return <>
    <nav>{TABS.map(t => <button key={t} aria-current={t === tab} onClick={() => { setTab(t); setMsg(''); }}>{t}</button>)}</nav>
    <main>
      <h2>{tab}</h2>
      {msg && <p role="status" className="note">{msg}</p>}
      {tab === 'Analysis' ? <Analysis /> : <Manage key={tab} tab={tab} say={setMsg} />}
    </main>
  </>;
}

function Manage({ tab, say }) {
  const [date, setDate] = useState(today());
  const [edit, setEdit] = useState(null);
  const [search, setSearch] = useState('');
  const workers = useData('/admin/workers');
  const path = { Attendance: `/admin/attendance?date=${date}`, 'Leave requests': '/admin/leaves', 'Work audits': '/admin/audits' }[tab] || '/admin/workers';
  const list = useData(path);

  const run = async (url, method, body, done) => {
    try { await api(url, method, body); say(done); await list.reload(); await workers.reload(); return true; }
    catch (e) { say(e.message); return false; }
  };
  const submit = (url, method, done) => async e => {
    e.preventDefault();
    const form = e.target;
    if (await run(url, method, Object.fromEntries(new FormData(form)), done)) { form.reset(); setEdit(null); }
  };
  const error = list.error || workers.error;
  if (error) return <p className="error">{error}</p>;
  if (!list.data || !workers.data) return <p>Loading…</p>;
  const rows = list.data;

  if (tab === 'Workers') return <>
    <form className="grid" key={edit?._id || 'new'} onSubmit={submit(edit ? `/admin/workers/${edit._id}` : '/admin/workers', edit ? 'PUT' : 'POST', edit ? 'Worker updated' : 'Worker registered')}>
      {FIELDS.map(([name, label, type = 'text']) => <label key={name}>{label}
        <input name={name} type={type} required={!(edit && name === 'password')} defaultValue={edit?.[name] ?? ''}
          placeholder={edit && name === 'password' ? 'Leave blank to keep' : ''} /></label>)}
      <button>{edit ? 'Save changes' : 'Register worker'}</button>
      {edit && <button type="button" onClick={() => setEdit(null)}>Cancel</button>}
    </form>
    <label>Search<input value={search} onChange={e => setSearch(e.target.value)} placeholder="Name, ID or department" /></label>
    <Table head={['ID', 'Name', 'Department', 'Mobile', 'Aadhaar', 'Relative', 'Address', 'Joined', 'Wage', 'Actions']}
      rows={workers.data.filter(w => `${w.name} ${w.workerId} ${w.department}`.toLowerCase().includes(search.toLowerCase()))
        .map(w => [w.workerId, w.name, w.department, w.mobile, 'XXXX XXXX ' + w.aadhaar.slice(-4), `${w.relativeName}, ${w.relativeContact}`, w.address, w.joiningDate, '₹' + w.dailyWage,
          <><button onClick={() => setEdit(w)}>Edit</button> <button className="danger" onClick={() =>
            confirm(`Delete ${w.name} and all their records?`) && run(`/admin/workers/${w._id}`, 'DELETE', undefined, 'Worker deleted')}>Delete</button></>])} />
  </>;

  if (tab === 'Attendance') return <>
    <label>Date<input type="date" value={date} max={today()} onChange={e => setDate(e.target.value)} /></label>
    <Table head={['ID', 'Name', 'Status', 'Mark']} rows={workers.data.map(w => {
      const now = rows.find(r => r.worker === w._id)?.status;
      return [w.workerId, w.name, now || 'Not marked', ['Present', 'Half day', 'Absent'].map(s =>
        <button key={s} aria-pressed={now === s} onClick={() => run('/admin/attendance', 'POST', { worker: w._id, date, status: s }, `${w.name}: ${s}`)}>{s}</button>)];
    })} />
  </>;

  if (tab === 'Leave requests') return <Table head={['Worker', 'From', 'To', 'Reason', 'Status']} rows={rows.map(l => [
    l.worker?.name, l.from, l.to, l.reason,
    l.status !== 'Pending' ? l.status : ['Approved', 'Rejected'].map(s =>
      <button key={s} onClick={() => run(`/admin/leaves/${l._id}`, 'PATCH', { status: s }, `Leave ${s.toLowerCase()}`)}>{s === 'Approved' ? 'Approve' : 'Reject'}</button>)])} />;

  return <>
    <form className="grid" onSubmit={submit('/admin/audits', 'POST', 'Audit saved')}>
      <label>Worker<select name="worker" required><option value="">Choose</option>{workers.data.map(w => <option key={w._id} value={w._id}>{w.workerId} {w.name}</option>)}</select></label>
      <label>Date<input name="date" type="date" defaultValue={today()} max={today()} required /></label>
      <label>Task checked<input name="task" required /></label>
      <label>Rating (1 to 5)<input name="rating" type="number" min="1" max="5" required /></label>
      <label>Remarks<input name="remarks" /></label>
      <button>Save audit</button>
    </form>
    <Table head={['Date', 'Worker', 'Task', 'Rating', 'Remarks']} rows={rows.map(a => [a.date, a.worker?.name, a.task, a.rating, a.remarks])} />
  </>;
}
