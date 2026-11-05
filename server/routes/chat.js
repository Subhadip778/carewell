import { Router } from 'express';
import Chat from '../models/Chat.js';
import Doctor from '../models/Doctor.js';
import { auth } from '../middleware/auth.js';
import { analyse } from '../utils/chatbot.js';
import { openSlots } from '../utils/helpers.js';
const r = Router();

async function hydrate(msgs) {
  return Promise.all(msgs.map(async (m) => {
    const o = m.toObject();
    const docs = await Doctor.find({ _id: { $in: o.suggestions || [] } });
    o.doctors = await Promise.all(docs.map(async (d) => ({ _id: d._id, name: d.name, specialty: d.specialty, hospital: d.hospital, slots: (await openSlots(d)).slice(0, 5) })));
    return o;
  }));
}
r.get('/', auth('patient'), async (req, res) => res.json(await hydrate(await Chat.find({ user: req.user.id }).sort('createdAt'))));

// FR-2 / FR-3: patient describes symptoms, bot suggests specialists
r.post('/', auth('patient'), async (req, res, next) => {
  try {
    const text = String(req.body.text || '').trim().slice(0, 500);
    if (!text) return res.status(400).json({ error: 'Describe your symptoms.' });
    await Chat.create({ user: req.user.id, role: 'me', text });
    const recent = (await Chat.find({ user: req.user.id, role: 'me' }).sort('-createdAt').limit(5)).map((m) => m.text).slice(1);
    const a = analyse(text, recent);
    const docs = await Doctor.find({ specialty: { $in: a.specialties } });
    const ids = a.specialties.map((s) => docs.find((d) => d.specialty === s)?._id).filter(Boolean);
    const slots = (await Promise.all(ids.map(async (id) => {
      const d = await Doctor.findById(id);
      return d ? (await openSlots(d)).slice(0, 3) : [];
    }))).flat();
    const reply = analyse(text, recent, slots);
    const bot = await Chat.create({ user: req.user.id, role: 'bot', text: reply.reply, warn: !!reply.emergency, suggestions: ids });
    res.json((await hydrate([bot]))[0]);
  } catch (e) { next(e); }
});
export default r;
