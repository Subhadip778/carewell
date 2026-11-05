import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { nextMrd } from '../models/Counter.js';
import { sign } from '../middleware/auth.js';
const r = Router();
const pub = (u) => ({ id: u._id, role: u.role, name: u.name, mrd: u.mrd, doctor: u.doctor });

// FR-1: register patient + auto-generate unique MRD number
r.post('/register', async (req, res, next) => {
  try {
    const { name, age, phone, password } = req.body;
    if (!name?.trim() || !(age >= 0 && age <= 120) || !/^\d{10}$/.test(phone || '') || (password || '').length < 6)
      return res.status(400).json({ error: 'Enter name, age, a 10-digit mobile number and a password of 6+ characters.' });
    if (await User.findOne({ phone })) return res.status(409).json({ error: 'This mobile number is already registered. Log in with your MRD number.' });
    const u = await User.create({ role: 'patient', name: name.trim(), age, phone, mrd: await nextMrd(), passwordHash: await bcrypt.hash(password, 10) });
    res.status(201).json({ token: sign(u), user: pub(u) });
  } catch (e) { next(e); }
});

// Patients log in with MRD number; doctors/admin with username
r.post('/login', async (req, res, next) => {
  try {
    const id = String(req.body.id || '').trim();
    const u = await User.findOne({ $or: [{ mrd: id.toUpperCase() }, { username: id.toLowerCase() }] });
    if (!u || !(await bcrypt.compare(String(req.body.password || ''), u.passwordHash)))
      return res.status(401).json({ error: 'ID or password is incorrect.' });
    res.json({ token: sign(u), user: pub(u) });
  } catch (e) { next(e); }
});
export default r;
