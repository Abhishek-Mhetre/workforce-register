import { useData } from '../api.jsx';

const Bars = ({ title, data, money }) => {
  const max = Math.max(1, ...data.map(d => d.value));
  return <section><h3>{title}</h3>
    {data.length ? data.map(d => <div className="bar" key={d.label} title={`${d.label}: ${d.value}`}>
      <span>{d.label}</span><i><b style={{ width: `${d.value / max * 100}%` }} /></i>
      <em>{money ? '₹' : ''}{d.value.toLocaleString('en-IN')}</em></div>) : <p>Mark attendance to see this chart.</p>}
  </section>;
};

export default function Analysis() {
  const { data, error, reload } = useData('/admin/analytics');
  if (error) return <p className="error">{error}</p>;
  if (!data) return <p>Loading…</p>;
  return <>
    <button onClick={reload}>Refresh</button>
    <dl>{[['Total labours', data.totalWorkers], ['Total wage expense', '₹' + data.totalExpense.toLocaleString('en-IN')],
      ['Present today', data.presentToday], ['Pending leaves', data.pendingLeaves]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    <div className="charts">
      <Bars title="Wage expense by month" data={data.expenseByMonth} money />
      <Bars title="Wage expense by department" data={data.expenseByDept} money />
      <Bars title="Labours by department" data={data.workersByDept} />
      <Bars title="Today's attendance" data={data.todayStatus} />
    </div>
  </>;
}
