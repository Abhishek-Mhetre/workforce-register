const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { User, Labour, Attendance, Leave, Audit } = require('../models');
const { today, isDate } = require('../dates');
const fail = (res, error, code = 400) => res.status(code).json({ error });
const FIELDS = ['workerId', 'name', 'address', 'aadhaar', 'mobile', 'department', 'relativeName', 'relativeContact', 'joiningDate', 'dailyWage'];
const pick = body => Object.fromEntries(FIELDS.filter(f => body[f] !== undefined).map(f => [f, body[f]]));

router.get('/workers', async (req, res) => res.json(await Labour.find().sort('workerId')));

async function save(worker, req, res) {
  const { password } = req.body;
  worker.set(pick(req.body));
  if (worker.joiningDate && !isDate(worker.joiningDate)) return fail(res, 'Joining date is invalid');
  if (password || worker.isNew) {
    if (!password || password.length < 6) return fail(res, 'Password needs at least 6 characters');
    worker.password = await bcrypt.hash(password, 10);
  }
  await worker.save();
  res.json({ ok: true });
}
router.post('/workers', (req, res) => save(new Labour(), req, res));
router.put('/workers/:id', async (req, res) => {
  const worker = await Labour.findById(req.params.id);
  return worker ? save(worker, req, res) : fail(res, 'Worker not found', 404);
});
router.delete('/workers/:id', async (req, res) => {
  const worker = await Labour.findByIdAndDelete(req.params.id);
  if (!worker) return fail(res, 'Worker not found', 404);
  await Promise.all([Attendance, Leave, Audit].map(M => M.deleteMany({ worker: worker._id })));
  res.json({ ok: true });
});

router.get('/attendance', async (req, res) => res.json(await Attendance.find({ date: String(req.query.date) })));
router.post('/attendance', async (req, res) => {
  const { worker, date, status } = req.body;
  const w = await Labour.findById(worker);
  if (!w) return fail(res, 'Worker not found', 404);
  if (!isDate(date) || date > today() || date < w.joiningDate) return fail(res, 'Date must be between joining date and today');
  const factor = { Present: 1, 'Half day': 0.5, Absent: 0 }[status];
  if (factor === undefined) return fail(res, 'Choose a valid status');
  // Keep the wage already recorded for that day, so later raises do not rewrite history
  const old = await Attendance.findOne({ worker, date });
  const rate = old && old.status !== 'Absent' ? old.wage / (old.status === 'Present' ? 1 : 0.5) : w.dailyWage;
  await Attendance.updateOne({ worker, date }, { status, wage: rate * factor }, { upsert: true });
  res.json({ ok: true });
});

router.get('/leaves', async (req, res) => res.json(await Leave.find().populate('worker', 'name workerId').sort('-from')));
router.patch('/leaves/:id', async (req, res) => {
  if (!['Approved', 'Rejected'].includes(req.body.status)) return fail(res, 'Choose approve or reject');
  const leave = await Leave.findOneAndUpdate({ _id: req.params.id, status: 'Pending' }, { status: req.body.status });
  return leave ? res.json({ ok: true }) : fail(res, 'Request already decided or not found', 409);
});

router.get('/audits', async (req, res) => res.json(await Audit.find().populate('worker', 'name workerId').sort('-date')));
router.post('/audits', async (req, res) => {
  const { worker, date, task, rating, remarks } = req.body;
  if (!(await Labour.exists({ _id: worker }))) return fail(res, 'Choose a worker');
  if (!isDate(date) || date > today()) return fail(res, 'Audit date cannot be in the future');
  await Audit.create({ worker, date, task, rating, remarks });
  res.json({ ok: true });
});

router.get('/analytics', async (req, res) => {
  const [workers, records, pendingLeaves] = await Promise.all([Labour.find(), Attendance.find(), Leave.countDocuments({ status: 'Pending' })]);
  const dept = Object.fromEntries(workers.map(w => [w.id, w.department]));
  const sum = (rows, key) => Object.entries(rows.reduce((acc, r) => ({ ...acc, [key(r)]: (acc[key(r)] || 0) + (r.value ?? r.wage) }), {}))
    .map(([label, value]) => ({ label, value })).sort((a, b) => a.label.localeCompare(b.label));
  const todays = records.filter(r => r.date === today());
  res.json({
    totalWorkers: workers.length, pendingLeaves,
    totalExpense: records.reduce((t, r) => t + r.wage, 0),
    presentToday: todays.filter(r => r.status !== 'Absent').length,
    workersByDept: sum(workers.map(w => ({ department: w.department, value: 1 })), r => r.department),
    expenseByDept: sum(records, r => dept[r.worker] || 'Other'),
    expenseByMonth: sum(records, r => r.date.slice(0, 7)),
    todayStatus: sum(todays.map(r => ({ status: r.status, value: 1 })), r => r.status),
  });
});
module.exports = router;
