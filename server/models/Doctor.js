import mongoose from 'mongoose';
export default mongoose.model('Doctor', new mongoose.Schema({
  name: { type: String, required: true },
  specialty: { type: String, required: true },
  hospital: String,
  slotTimes: [String], // daily slot times, "HH:MM"
}));
