const jwt = require('jsonwebtoken');
const { User } = require('./models');
const secret = process.env.JWT_SECRET || 'dev-only-secret';

// Loads the user on every request, so deleted workers lose access at once
const auth = role => async (req, res, next) => {
  let id;
  try { id = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), secret).id; }
  catch { return res.status(401).json({ error: 'Please sign in again' }); }
  req.user = await User.findById(id);
  if (!req.user) return res.status(401).json({ error: 'Please sign in again' });
  if (req.user.role !== role) return res.status(403).json({ error: 'You do not have access' });
  next();
};
module.exports = { auth, secret };
