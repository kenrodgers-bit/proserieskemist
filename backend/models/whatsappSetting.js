import mongoose from 'mongoose';
const { Schema } = mongoose;

const WhatsappSettingSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User' },
  phone_number: { type: String, required: true },
  enabled: { type: Boolean, default: true },
  last_sent_at: { type: Date },
  updated_at: { type: Date, default: Date.now }
});

export default mongoose.model('WhatsappSetting', WhatsappSettingSchema);
