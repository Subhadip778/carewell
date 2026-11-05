import mongoose from 'mongoose';
const { Schema } = mongoose;
export default mongoose.model('Visit', new Schema({
  patient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  mrd: { type: String, required: true, index: true },
  doctor: { type: Schema.Types.ObjectId, ref: 'Doctor' },
  doctorName: String,
  date: String,
  diagnosis: String,    // AES-256-GCM encrypted
  prescription: String, // AES-256-GCM encrypted
  appointment: { type: Schema.Types.ObjectId, ref: 'Appointment' },
}, { timestamps: true }));
