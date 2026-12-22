const { Schema, model } = require('mongoose');
const req = { type: String, required: true, trim: true };
const digits = (n, name) => ({ ...req, match: [new RegExp(`^\\d{${n}}$`), `${name} must be ${n} digits`] });
const ref = { type: Schema.Types.ObjectId, ref: 'User', required: true };

const User = model('User', new Schema({
  role: { type: String, enum: ['admin', 'labour'], default: 'labour' },
  workerId: { ...req, unique: true, uppercase: true },
  password: { type: String, required: true, select: false },
  name: req,
  address: String, aadhaar: { type: String, unique: true, sparse: true }, mobile: String,
  department: String, relativeName: String, relativeContact: String,
  joiningDate: String, dailyWage: { type: Number, min: [1, 'Daily wage must be above 0'] },
}));

// Extra rules for labours only (the admin account has no Aadhaar or wage)
const Labour = User.discriminator('Labour', new Schema({
  address: req, department: req, relativeName: req,
  aadhaar: digits(12, 'Aadhaar number'),
  mobile: digits(10, 'Mobile number'),
  relativeContact: digits(10, 'Relative contact'),
  joiningDate: { ...req, match: [/^\d{4}-\d{2}-\d{2}$/, 'Joining date is invalid'] },
  dailyWage: { type: Number, required: true },
}), 'labour');

const attendance = new Schema({ worker: ref, date: req, status: { ...req, enum: ['Present', 'Half day', 'Absent'] }, wage: Number });
attendance.index({ worker: 1, date: 1 }, { unique: true });

const Attendance = model('Attendance', attendance);
const Leave = model('Leave', new Schema({ worker: ref, from: req, to: req, reason: req,
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' } }));
const Audit = model('Audit', new Schema({ worker: ref, date: req, task: req, remarks: String,
  rating: { type: Number, required: true, min: 1, max: 5 } }));

module.exports = { User, Labour, Attendance, Leave, Audit };
