import mongoose from 'mongoose';
const { Schema } = mongoose;

const AuditLogSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User' },
  action: { type: String },
  resource: { type: String },
  details: { type: Schema.Types.Mixed },
  created_at: { type: Date, default: Date.now }
});

export default mongoose.model('AuditLog', AuditLogSchema);
