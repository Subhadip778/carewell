import mongoose from 'mongoose';
const { Schema } = mongoose;
export default mongoose.model('Chat', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  role: { type: String, enum: ['me', 'bot'] },
  text: String,
  warn: Boolean,
  suggestions: [{ type: Schema.Types.ObjectId, ref: 'Doctor' }],
}, { timestamps: true }));
