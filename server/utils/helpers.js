import crypto from 'crypto';
import Appointment from '../models/Appointment.js';

// ---- AES-256-GCM encryption for diagnoses and prescriptions (NFR-2) ----
const key = () => Buffer.from(process.env.DATA_KEY, 'hex');
export const encrypt = (text) => {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const enc = Buffer.concat([c.update(text, 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), enc].map((b) => b.toString('base64')).join('.');
};
export const decrypt = (s) => {
  try {
    const [iv, tag, enc] = s.split('.').map((x) => Buffer.from(x, 'base64'));
    const d = crypto.createDecipheriv('aes-256-gcm', key(), iv); d.setAuthTag(tag);
    return Buffer.concat([d.update(enc), d.final()]).toString('utf8');
  } catch { return '[unreadable]'; }
};

// ---- slots ----
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const upcomingDates = (n = 4) => Array.from({ length: n }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return iso(d); });
export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export async function openSlots(doc, excludeId) {
  const dates = upcomingDates();
  const q = { doctor: doc._id, date: { $in: dates }, status: 'Booked' };
  if (excludeId) q._id = { $ne: excludeId };
  const taken = new Set((await Appointment.find(q)).map((a) => a.date + '|' + a.time));
  return dates.flatMap((date) => doc.slotTimes.filter((time) => !taken.has(date + '|' + time)).map((time) => ({ date, time })));
}
export const usernameFor = (name) => name.replace(/^Dr\.\s*/i, '').toLowerCase().trim().replace(/\s+/g, '.');
