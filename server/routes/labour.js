const router = require('express').Router();
const { Attendance, Leave, Audit } = require('../models');
const { today, isDate } = require('../dates');

router.get('/', async (req, res) => {
  const mine = { worker: req.user._id };
  const [attendance, leaves, audits] = await Promise.all([
    Attendance.find(mine).sort('-date'), Leave.find(mine).sort('-from'), Audit.find(mine).sort('-date')]);
  res.json({ profile: req.user, attendance, leaves, audits });
});
router.post('/leaves', async (req, res) => {
  const { from, to, reason } = req.body;
  if (!isDate(from) || !isDate(to) || from < today() || to < from)
    return res.status(400).json({ error: 'Choose dates from today onwards, with the end after the start' });
  const clash = await Leave.exists({ worker: req.user._id, status: { $ne: 'Rejected' }, from: { $lte: to }, to: { $gte: from } });
  if (clash) return res.status(409).json({ error: 'You already have leave for these dates' });
  await Leave.create({ worker: req.user._id, from, to, reason });
  res.json({ ok: true });
});
module.exports = router;
