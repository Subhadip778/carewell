import mongoose from 'mongoose';
const Counter = mongoose.model('Counter', new mongoose.Schema({ _id: String, seq: { type: Number, default: 0 } }));
// Atomic counter -> unique MRD number such as MRD20260001
export async function nextMrd() {
  const c = await Counter.findByIdAndUpdate('mrd', { $inc: { seq: 1 } }, { new: true, upsert: true });
  return 'MRD' + new Date().getFullYear() + String(c.seq).padStart(4, '0');
}
