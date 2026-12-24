import { useCallback, useEffect, useState } from 'react';

export async function api(path, method = 'GET', body) {
  const token = JSON.parse(sessionStorage.getItem('user') || '{}').token;
  const API_URL = import.meta.env.VITE_API_URL || '';
const res = await fetch(API_URL + '/api' + path, { method, body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` } }).catch(() => null);
  const data = await res?.json().catch(() => null);
  if (!res || !data) throw new Error('Cannot reach the server. Check that it is running.');
  if (res.status === 401 && path !== '/login') { sessionStorage.clear(); location.assign('/'); }
  if (!res.ok) throw new Error(data.error);
  return data;
}

export function useData(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const reload = useCallback(() => api(path).then(d => { setData(d); setError(''); }).catch(e => setError(e.message)), [path]);
  useEffect(() => { setData(null); reload(); }, [reload]);
  return { data, error, reload };
}

export const Table = ({ head, rows }) => (
  <div className="scroll"><table>
    <thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.length ? rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)
      : <tr><td colSpan={head.length}>No records yet.</td></tr>}</tbody>
  </table></div>
);
export const today = () => new Date().toLocaleDateString('en-CA');
