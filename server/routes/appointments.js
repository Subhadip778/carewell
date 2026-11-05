import { Router } from 'express';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import Notification from '../models/Notification.js';
import { auth } from '../middleware/auth.js';
import { openSlots } from '../utils/helpers.js';
const r = Router();
const notify = (user, message) => Notification.create({ user, message }); // stand-in for SMS/e-mail gateway (FR-6)
const dup = (e, res, next) => e.code === 11000 ? res.status(409).json({ error: 'That slot was just taken. Pick another.' }) : next(e);
const hasSlot = async (doc, date, time, excl) => (await openSlots(doc, excl)).some((s) => s.date === date && s.time === time);

r.get('/mine', auth('patient'), async (req, res) =>
  res.json(await Appointment.find({ patient: req.user.id }).populate('doctor', 'name specialty hospital').sort('-date -time')));
r.get('/doctor', auth('doctor'), async (req, res) =>
  res.json(await Appointment.find({ doctor: req.user.doctor }).populate('patient', 'name mrd age').sort('date time')));
r.get('/notifications', auth('patient'), async (req, res) =>
  res.json(await Notification.find({ user: req.user.id }).sort('-createdAt').limit(30)));

// FR-4: book / reschedule / cancel
r.post('/', auth('patient'), async (req, res, next) => {
  try {
    const { doctorId, date, time } = req.body;
    const doc = await Doctor.findById(doctorId);
    if (!doc || !(await hasSlot(doc, date, time))) return res.status(409).json({ error: 'That slot is not available. Pick another.' });
    const a = await Appointment.create({ patient: req.user.id, mrd: req.user.mrd, doctor: doc._id, date, time });
    await notify(req.user.id, `Confirmed: ${doc.name} (${doc.specialty}) on ${date} at ${time}.`);
    res.status(201).json(a);
  } catch (e) { dup(e, res, next); }
});
r.patch('/:id/reschedule', auth('patient'), async (req, res, next) => {
  try {
    const a = await Appointment.findOne({ _id: req.params.id, patient: req.user.id, status: 'Booked' });
    if (!a) return res.status(404).json({ error: 'Appointment not found.' });
    const doc = await Doctor.findById(a.doctor);
    if (!(await hasSlot(doc, req.body.date, req.body.time, a._id))) return res.status(409).json({ error: 'That slot is not available.' });
    a.date = req.body.date; a.time = req.body.time; await a.save();
    await notify(req.user.id, `Rescheduled: ${doc.name} on ${a.date} at ${a.time}.`);
    res.json(a);
  } catch (e) { dup(e, res, next); }
});
r.patch('/:id/cancel', auth('patient'), async (req, res, next) => {
  try {
    const a = await Appointment.findOneAndUpdate({ _id: req.params.id, patient: req.user.id, status: 'Booked' }, { status: 'Cancelled' }, { new: true });
    if (!a) return res.status(404).json({ error: 'Appointment not found.' });
    await notify(req.user.id, `Cancelled: appointment on ${a.date} at ${a.time}.`);
    res.json(a);
  } catch (e) { next(e); }
});
export default r;
