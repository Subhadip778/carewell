import { Router } from 'express';
import User from '../models/User.js';
import Visit from '../models/Visit.js';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import Notification from '../models/Notification.js';
import { auth } from '../middleware/auth.js';
import { encrypt, decrypt } from '../utils/helpers.js';
const r = Router();
const clean = (v) => ({ _id: v._id, date: v.date, doctorName: v.doctorName, diagnosis: decrypt(v.diagnosis), prescription: decrypt(v.prescription) });
const history = async (mrd) => (await Visit.find({ mrd }).sort('-date')).map(clean);

// FR-5: patient reads own history by MRD
r.get('/me', auth('patient'), async (req, res) => {
  const u = await User.findById(req.user.id);
  res.json({ patient: { name: u.name, age: u.age, mrd: u.mrd }, visits: await history(u.mrd) });
});

// Authorized doctor (has an appointment with this patient) or admin reads a record by MRD
r.get('/patient/:mrd', auth('doctor', 'admin'), async (req, res) => {
  const p = await User.findOne({ mrd: req.params.mrd.toUpperCase(), role: 'patient' });
  if (!p) return res.status(404).json({ error: 'No patient found with that MRD.' });
  let open = [];
  if (req.user.role === 'doctor') {
    const mine = await Appointment.find({ patient: p._id, doctor: req.user.doctor, status: { $ne: 'Cancelled' } });
    if (!mine.length) return res.status(403).json({ error: 'Access denied. You can only open records of patients who have an appointment with you.' });
    open = mine.filter((a) => a.status === 'Booked');
  }
  res.json({ patient: { name: p.name, age: p.age, mrd: p.mrd }, visits: await history(p.mrd), open });
});

// Doctor completes a visit: diagnosis + prescription stored encrypted under the MRD
r.post('/complete', auth('doctor'), async (req, res, next) => {
  try {
    const { appointmentId, diagnosis, prescription } = req.body;
    if (!diagnosis?.trim()) return res.status(400).json({ error: 'Enter a diagnosis.' });
    const a = await Appointment.findOne({ _id: appointmentId, doctor: req.user.doctor, status: 'Booked' });
    if (!a) return res.status(404).json({ error: 'Appointment not found.' });
    const d = await Doctor.findById(a.doctor);
    await Visit.create({ patient: a.patient, mrd: a.mrd, doctor: d._id, doctorName: d.name, date: a.date, appointment: a._id,
      diagnosis: encrypt(diagnosis.trim()), prescription: encrypt((prescription || 'None').trim()) });
    a.status = 'Completed'; await a.save();
    await Notification.create({ user: a.patient, message: `Visit summary from ${d.name} added to your record.` });
    res.json({ ok: true });
  } catch (e) { next(e); }
});
export default r;
