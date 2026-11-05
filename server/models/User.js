import mongoose from 'mongoose';
const { Schema } = mongoose;
const schema = new Schema({
  role: { type: String, enum: ['patient', 'doctor', 'admin'], required: true },
  name: String,
  age: Number,
  phone: { type: String, unique: true, sparse: true },
  mrd: { type: String, unique: true, sparse: true },       // patients only
  username: { type: String, unique: true, sparse: true },  // doctors/admin only
  passwordHash: { type: String, required: true },
  doctor: { type: Schema.Types.ObjectId, ref: 'Doctor' },  // doctor accounts only
}, { timestamps: true });
export default mongoose.model('User', schema);
