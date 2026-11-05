import { Router } from 'express';
import bcrypt from 'bcryptjs';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import { auth } from '../middleware/auth.js';
import { openSlots, TIME_RE, usernameFor } from '../utils/helpers.js';
const r = Router();
const parseTimes = (t) => (Array.isArray(t) ? t : String(t || '').split(',')).map((s) => s.trim()).filter(Boolean);
const bad = (res, m) => res.status(400).json({ error: m });

r.get('/', auth(), async (req, res) => res.json(await Doctor.find().sort('name')));
r.get('/:id/slots', auth(), async (req, res) => {
  const d = await Doctor.findById(req.params.id);
  if (!d) return res.status(404).json({ error: 'Doctor not found.' });
  res.json(await openSlots(d, req.query.exclude));
});

// Admin: manage doctors, specialties, schedules
r.post('/', auth('admin'), async (req, res, next) => {
  try {
    const { name, specialty, hospital } = req.body, times = parseTimes(req.body.slotTimes);
    if (!name?.trim() || !specialty || !times.length || !times.every((t) => TIME_RE.test(t))) return bad(res, 'Enter name, specialty and slot times like 09:00, 14:30.');
    const d = await Doctor.create({ name: name.trim(), specialty, hospital, slotTimes: times });
    const username = usernameFor(d.name);
    if (!(await User.findOne({ username }))) await User.create({ role: 'doctor', name: d.name, username, passwordHash: await bcrypt.hash('doctor123', 10), doctor: d._id });
    res.status(201).json(d);
  } catch (e) { next(e); }
});
r.put('/:id', auth('admin'), async (req, res, next) => {
  try {
    const times = parseTimes(req.body.slotTimes);
    if (!times.length || !times.every((t) => TIME_RE.test(t))) return bad(res, 'Use times like 09:00, 14:30.');
    res.json(await Doctor.findByIdAndUpdate(req.params.id, { specialty: req.body.specialty, hospital: req.body.hospital, slotTimes: times }, { new: true }));
  } catch (e) { next(e); }
});
r.delete('/:id', auth('admin'), async (req, res, next) => {
  try {
    if (await Appointment.exists({ doctor: req.params.id, status: 'Booked' })) return bad(res, 'Cannot remove: doctor has booked appointments.');
    await Doctor.findByIdAndDelete(req.params.id); await User.deleteOne({ doctor: req.params.id });
    res.json({ ok: true });
  } catch (e) { next(e); }
});
export default r;
