import fetch from 'node-fetch';
import WhatsappSetting from '../models/whatsappSetting.js';
import Sale from '../models/sale.js';
import Product from '../models/product.js';
import mongoose from 'mongoose';

const WHATSAPP_API_BASE = process.env.WHATSAPP_API_BASE;
const WHATSAPP_API_KEY = process.env.WHATSAPP_API_KEY;

export async function buildReportMessage(setting) {
  const start = new Date();
  start.setHours(0,0,0,0);

  const sales = await Sale.find({ created_at: { $gte: start } });
  const totalSales = sales.reduce((s, r) => s + (r.total_amount || 0), 0);
  const totalProfit = sales.reduce((s, r) => s + (r.total_profit || 0), 0);
  const transactions = sales.length;

  const best = await Sale.aggregate([
    { $unwind: '$items' },
    { $group: { _id: '$items.product_id', totalSold: { $sum: '$items.quantity' } } },
    { $sort: { totalSold: -1 } },
    { $limit: 5 },
    { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
    { $unwind: '$product' },
    { $project: { name: '$product.name' } }
  ]);

  const low = await Product.find({ $expr: { $lt: ['$quantity', '$low_stock_threshold'] } }).limit(5);
  const stockValue = (await Product.aggregate([{ $project: { v: { $multiply: ['$quantity', '$buying_price'] } } }, { $group: { _id: null, total: { $sum: '$v' } } }]))[0]?.total || 0;

  const lines = [
    'CHEMIST DAILY REPORT',
    `Date: ${start.toLocaleDateString('en-GB')}`,
    '',
    `Total Sales: KSh ${totalSales}`,
    `Profit: KSh ${totalProfit}`,
    `Transactions: ${transactions}`,
    '',
    'Top Products:',
    ...best.map((b, i) => `${i+1}. ${b.name}`),
    '',
    'Low Stock Alerts:',
    ...low.map((p) => `- ${p.name}: ${p.quantity} left`),
    '',
    `Current Stock Value: KSh ${stockValue}`,
    '',
    'Generated automatically at 7:00 PM'
  ];

  return lines.join('\n');
}

export async function invokeSendNow(phone_number) {
  if (!WHATSAPP_API_BASE || !WHATSAPP_API_KEY) throw new Error('WhatsApp provider not configured');
  const summary = await buildReportMessage();
  const res = await fetch(`${WHATSAPP_API_BASE}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${WHATSAPP_API_KEY}` },
    body: JSON.stringify({ to: phone_number, type: 'text', text: { body: summary } })
  });
  return res.json();
}

export async function sendScheduledReports() {
  const settings = await WhatsappSetting.find({ enabled: true }).populate('user_id');
  for (const s of settings) {
    try {
      const summary = await buildReportMessage(s);
      // send via provider
      if (WHATSAPP_API_BASE && WHATSAPP_API_KEY) {
        await fetch(`${WHATSAPP_API_BASE}/messages`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${WHATSAPP_API_KEY}` },
          body: JSON.stringify({ to: s.phone_number, type: 'text', text: { body: summary } })
        });
        s.last_sent_at = new Date();
        await s.save();
      }
    } catch (err) {
      console.error('Send failed for', s.phone_number, err.message);
    }
  }
}
