import mongoose from 'mongoose';
const { Schema } = mongoose;

const SaleItemSchema = new Schema({
  product_id: { type: Schema.Types.ObjectId, ref: 'Product' },
  quantity: { type: Number },
  unit_type: { type: String },
  unit_price: { type: Number },
  subtotal: { type: Number }
});

const SaleSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User' },
  cashier_name: { type: String },
  total_amount: { type: Number },
  total_profit: { type: Number },
  payment_method: { type: String, enum: ['cash','mpesa'], default: 'cash' },
  created_at: { type: Date, default: Date.now },
  items: [SaleItemSchema]
});

export default mongoose.model('Sale', SaleSchema);
