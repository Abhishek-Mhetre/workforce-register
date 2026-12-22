const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('./models');
const { auth, secret } = require('./auth');

const app = express();
app.use(cors(), express.json());

app.post('/api/login', async (req, res) => {
  const { workerId, password } = req.body || {};
  if (!workerId || !password) return res.status(400).json({ error: 'Enter your ID and password' });
  const user = await User.findOne({ workerId: String(workerId).trim().toUpperCase() }).select('+password');
  if (!user || !(await bcrypt.compare(String(password), user.password)))
    return res.status(401).json({ error: 'Wrong ID or password' });
  res.json({ token: jwt.sign({ id: user.id }, secret, { expiresIn: '8h' }), role: user.role, name: user.name });
});

app.use('/api/admin', auth('admin'), require('./routes/admin'));
app.use('/api/me', auth('labour'), require('./routes/labour'));

app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ error: 'This ID or Aadhaar number is already registered' });
  if (['ValidationError', 'CastError'].includes(err.name) || err.status === 400)
    return res.status(400).json({ error: err.errors ? Object.values(err.errors).map(e => e.message).join(', ') : 'Invalid input' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
});
module.exports = app;
