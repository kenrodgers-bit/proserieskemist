import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import User from './models/user.js';
import Product from './models/product.js';
import WhatsappSetting from './models/whatsappSetting.js';

dotenv.config();
const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) throw new Error('Set MONGODB_URI in env');

await mongoose.connect(mongoUri);
console.log('Connected to Mongo for seeding');

await User.deleteMany({});
await Product.deleteMany({});
await WhatsappSetting.deleteMany({});

const adminPass = await bcrypt.hash('AdminPass123!', 10);
const cashierPass = await bcrypt.hash('CashierPass123!', 10);

const admin = await User.create({ email: 'admin@chemistpos.co.ke', full_name: 'Owner Admin', password_hash: adminPass, role: 'admin', active: true });
const cashier = await User.create({ email: 'cashier@chemistpos.co.ke', full_name: 'Cashier Ken', password_hash: cashierPass, role: 'cashier', active: true });

await Product.insertMany([
  { name: 'Paracetamol Tablets', unit_type: 'tablet', quantity: 250, buying_price: 10, selling_price: 18, expiry_date: new Date('2026-12-01'), batch_number: 'BATCH01', supplier: 'Kenya Pharma', low_stock_threshold: 20, unit_conversion: '1 strip = 10 tablets' },
  { name: 'Cetirizine Syrup', unit_type: 'syrup', quantity: 30, buying_price: 220, selling_price: 350, expiry_date: new Date('2026-08-15'), batch_number: 'BATCH02', supplier: 'HealthCo', low_stock_threshold: 5 },
  { name: 'Amoxicillin Capsules', unit_type: 'strip', quantity: 60, buying_price: 340, selling_price: 520, expiry_date: new Date('2026-11-10'), batch_number: 'BATCH03', supplier: 'Pharmex', low_stock_threshold: 10, unit_conversion: '1 box = 10 strips' }
]);

await WhatsappSetting.create({ user_id: admin._id, phone_number: '+254712345678', enabled: true });

console.log('Seed completed');
process.exit(0);
