import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import bcrypt from 'bcryptjs';
import authRoutes from './routes/auth.js';
import chatRoutes from './routes/chat.js';
import doctorRoutes from './routes/doctors.js';
import apptRoutes from './routes/appointments.js';
import recordRoutes from './routes/records.js';
import Doctor from './models/Doctor.js';
import User from './models/User.js';
import { usernameFor } from './utils/helpers.js';

const app = express();
app.use(helmet());
// Frontend and API share one Vercel origin, so CORS is only needed for local dev
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '50kb' }));

app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', apptRoutes);
app.use('/api/records', recordRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Server error' });
});

async function ensureSeedData() {
  if (await Doctor.countDocuments()) return;
  const docs = [
    ['Dr. Maya Iyer', 'General Physician', 'Lakeside Clinic'], ['Dr. Priya Nair', 'Cardiologist', 'Heartline Centre'],
    ['Dr. Elena Rossi', 'Dermatologist', 'Clearskin Clinic'], ['Dr. Hiro Tanaka', 'Neurologist', 'Neuro Institute'],
    ['Dr. Aisha Khan', 'Orthopedist', 'Motion Ortho'], ['Dr. Lucas Meyer', 'ENT Specialist', 'Lakeside Clinic'],
    ['Dr. Grace Liu', 'Gastroenterologist', 'Digestive Care'], ['Dr. Omar Haddad', 'Pulmonologist', 'Breathe Easy Centre'],
    ['Dr. Nina Petrova', 'Pediatrician', 'Little Steps Clinic'], ['Dr. Rhea Mehta', 'Gynecologist', 'Women’s Health Hub'],
    ['Dr. Daniel Ford', 'Psychiatrist', 'Mindwell Practice'], ['Dr. Sofia Mendes', 'Ophthalmologist', 'Clear Vision Eye Care'],
    ['Dr. Kwame Boateng', 'Endocrinologist', 'Metabolic Care'],
  ];
  const hash = await bcrypt.hash('doctor123', 10);
  for (const [name, specialty, hospital] of docs) {
    const d = await Doctor.create({ name, specialty, hospital, slotTimes: ['09:00', '10:30', '14:00', '16:30'] });
    await User.create({ role: 'doctor', name, username: usernameFor(name), passwordHash: hash, doctor: d._id });
  }
  if (!(await User.findOne({ username: 'admin' })))
    await User.create({ role: 'admin', name: 'Admin', username: 'admin', passwordHash: await bcrypt.hash('admin123', 10) });
}


// Cached across warm serverless invocations
let ready;
export function connectDb() {
  if (!process.env.DATA_KEY || process.env.DATA_KEY.length !== 64)
    throw new Error('DATA_KEY must be 64 hex characters. See .env.example');
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET)
    throw new Error('MONGO_URI and JWT_SECRET must be set');
  ready ??= (async () => {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
    await ensureSeedData();
  })().catch((e) => { ready = undefined; throw e; });
  return ready;
}

export default app;
