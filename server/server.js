const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const app = require('./app');
const { User } = require('./models');

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/workforce');
  if (!(await User.exists({ role: 'admin' }))) {
    await User.create({ role: 'admin', workerId: 'ADMIN', name: 'Administrator',
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 10) });
  }
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`API running on http://localhost:${port}`));
})().catch(e => { console.error('Could not start. Is MongoDB running?', e.message); process.exit(1); });
