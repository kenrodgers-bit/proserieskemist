import mongoose from 'mongoose';

const { Schema } = mongoose;

const UserSchema = new Schema({
  email: { type: String, required: true, unique: true },
  full_name: { type: String, required: true },
  password_hash: { type: String, required: true },
  role: { type: String, enum: ['admin', 'cashier'], default: 'cashier' },
  active: { type: Boolean, default: true },
  avatar_url: { type: String },
  phone_number: { type: String },
  created_at: { type: Date, default: Date.now }
});

export default mongoose.model('User', UserSchema);
