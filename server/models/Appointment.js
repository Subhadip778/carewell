import mongoose from 'mongoose';
const { Schema } = mongoose;
const schema = new Schema({
  patient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  mrd: { type: String, required: true },
  doctor: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  time: { type: String, required: true }, // HH:MM
  status: { type: String, enum: ['Booked', 'Cancelled', 'Completed'], default: 'Booked' },
}, { timestamps: true });
// A doctor slot can be held by only one Booked appointment (prevents double booking)
schema.index({ doctor: 1, date: 1, time: 1 }, { unique: true, partialFilterExpression: { status: 'Booked' } });
export default mongoose.model('Appointment', schema);
