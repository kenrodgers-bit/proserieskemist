import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import productsRoutes from './routes/products.js';
import salesRoutes from './routes/sales.js';
import whatsappRoutes from './routes/whatsapp.js';
import staffRoutes from './routes/staff.js';
import cron from 'node-cron';
import { sendScheduledReports } from './workers/whatsapp-worker.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const port = process.env.API_PORT || 8080;
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error('MONGODB_URI not set. Exiting.');
  process.exit(1);
}

mongoose.connect(mongoUri, { autoIndex: true }).then(() => console.log('MongoDB connected')).catch((err) => {
  console.error('MongoDB connection error', err);
  process.exit(1);
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/whatsapp', whatsappRoutes);
app.use('/api/staff', staffRoutes);
import auditRoutes from './routes/audit.js';
app.use('/api/audit', auditRoutes);
import meRoutes from './routes/me.js';
app.use('/api/auth', meRoutes);

app.get('/api/health', (req, res) => res.json({ ok: true }));

// Schedule cron: Mon-Fri at 19:00 East Africa Time (EAT is UTC+3). We run at 16:00 UTC.
cron.schedule('0 16 * * 1-5', async () => {
  console.log('Running scheduled WhatsApp reports job');
  try {
    await sendScheduledReports();
  } catch (err) {
    console.error('Scheduled job error', err);
  }
});

app.listen(port, () => {
  console.log(`API listening on port ${port}`);
});
