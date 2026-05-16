import mongoose from 'mongoose';
const { Schema } = mongoose;

const ProductSchema = new Schema({
  name: { type: String, required: true },
  barcode: { type: String },
  unit_type: { type: String, enum: ['tablet','strip','box','bottle','syrup'], required: true },
  quantity: { type: Number, default: 0 },
  buying_price: { type: Number, default: 0 },
  selling_price: { type: Number, default: 0 },
  expiry_date: { type: Date },
  batch_number: { type: String },
  supplier: { type: String },
  low_stock_threshold: { type: Number, default: 5 },
  unit_conversion: { type: String },
  updated_at: { type: Date, default: Date.now }
});

ProductSchema.index({ quantity: 1 });
ProductSchema.index({ expiry_date: 1 });

export default mongoose.model('Product', ProductSchema);
