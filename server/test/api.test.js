const test = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const app = require('../app');
const { User } = require('../models');

test('main workflows', async t => {
  await mongoose.connect('mongodb://127.0.0.1:27017/workforce_test');
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map(m => m.init()));
  await User.create({ role: 'admin', workerId: 'ADMIN', name: 'A', password: await bcrypt.hash('Admin@123', 10) });
  const server = app.listen(0);
  t.after(async () => { server.close(); await mongoose.disconnect(); });
  const call = async (method, path, body, token) => {
    const r = await fetch(`http://localhost:${server.address().port}/api${path}`, { method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: body && JSON.stringify(body) });
    return { status: r.status, data: await r.json() };
  };
  const today = new Date().toLocaleDateString('en-CA');
  const admin = (await call('POST', '/login', { workerId: 'admin', password: 'Admin@123' })).data.token;
  const w = { workerId: 'W001', password: 'secret1', name: 'Test', address: 'Addr', aadhaar: '123412341234', mobile: '9000000000',
    department: 'Civil', relativeName: 'R', relativeContact: '9000000001', joiningDate: '2026-01-01', dailyWage: 600 };

  assert.equal((await call('POST', '/admin/workers', { ...w, aadhaar: '12' }, admin)).status, 400);
  assert.equal((await call('POST', '/admin/workers', w, admin)).status, 200);
  assert.equal((await call('POST', '/admin/workers', w, admin)).status, 409);
  const id = (await call('GET', '/admin/workers', null, admin)).data[0]._id;
  const lab = (await call('POST', '/login', { workerId: 'W001', password: 'secret1' })).data.token;
  assert.equal((await call('GET', '/admin/workers', null, lab)).status, 403);
  assert.equal((await call('POST', '/admin/attendance', { worker: id, date: today, status: 'Half day' }, admin)).status, 200);
  assert.equal((await call('GET', '/admin/analytics', null, admin)).data.totalExpense, 300);
  assert.equal((await call('POST', '/me/leaves', { from: today, to: today, reason: 'Fever' }, lab)).status, 200);
  assert.equal((await call('POST', '/me/leaves', { from: today, to: today, reason: 'Again' }, lab)).status, 409);
  const leave = (await call('GET', '/admin/leaves', null, admin)).data[0]._id;
  assert.equal((await call('PATCH', `/admin/leaves/${leave}`, { status: 'Approved' }, admin)).status, 200);
  assert.equal((await call('POST', '/admin/audits', { worker: id, date: today, task: 'Wall', rating: 9 }, admin)).status, 400);
  assert.equal((await call('DELETE', `/admin/workers/${id}`, null, admin)).status, 200);
  assert.equal((await call('GET', '/me', null, lab)).status, 401);
});
