import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import Doctor from './models/Doctor.js';
import User from './models/User.js';
import { usernameFor } from './utils/helpers.js';

const DOCS = [
  ['Dr. Maya Iyer', 'General Physician', 'Lakeside Clinic'], ['Dr. Priya Nair', 'Cardiologist', 'Heartline Centre'],
  ['Dr. Elena Rossi', 'Dermatologist', 'Clearskin Clinic'], ['Dr. Hiro Tanaka', 'Neurologist', 'Neuro Institute'],
  ['Dr. Aisha Khan', 'Orthopedist', 'Motion Ortho'], ['Dr. Lucas Meyer', 'ENT Specialist', 'Lakeside Clinic'],
  ['Dr. Grace Liu', 'Gastroenterologist', 'Digestive Care'], ['Dr. Omar Haddad', 'Pulmonologist', 'Breathe Easy Centre'],
  ['Dr. Nina Petrova', 'Pediatrician', 'Little Steps Clinic'], ['Dr. Rhea Mehta', 'Gynecologist', 'Women’s Health Hub'],
  ['Dr. Daniel Ford', 'Psychiatrist', 'Mindwell Practice'], ['Dr. Sofia Mendes', 'Ophthalmologist', 'Clear Vision Eye Care'],
  ['Dr. Kwame Boateng', 'Endocrinologist', 'Metabolic Care'],
];
await mongoose.connect(process.env.MONGO_URI);
if (!(await Doctor.countDocuments())) {
  const hash = await bcrypt.hash('doctor123', 10);
  for (const [name, specialty, hospital] of DOCS) {
    const d = await Doctor.create({ name, specialty, hospital, slotTimes: ['09:00', '10:30', '14:00', '16:30'] });
    await User.create({ role: 'doctor', name, username: usernameFor(name), passwordHash: hash, doctor: d._id });
  }
}
if (!(await User.findOne({ username: 'admin' })))
  await User.create({ role: 'admin', name: 'Admin', username: 'admin', passwordHash: await bcrypt.hash('admin123', 10) });
console.log('Seeded. Admin: admin / admin123. Doctors: e.g. maya.iyer / doctor123');
await mongoose.disconnect();
