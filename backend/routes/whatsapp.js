import express from 'express';
import WhatsappSetting from '../models/whatsappSetting.js';
import authMiddleware from '../util/auth-mw.js';
import { invokeSendNow } from '../workers/whatsapp-worker.js';

const router = express.Router();

router.get('/settings', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  const settings = await WhatsappSetting.findOne({ user_id: req.user.id });
  res.json(settings);
});

router.post('/settings', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  const { phone_number, enabled } = req.body;
  let s = await WhatsappSetting.findOne({ user_id: req.user.id });
  if (!s) s = new WhatsappSetting({ user_id: req.user.id, phone_number, enabled });
  else { s.phone_number = phone_number; s.enabled = enabled; }
  await s.save();
  res.json(s);
});

router.post('/send', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  const { phone_number } = req.body;
  try {
    const result = await invokeSendNow(phone_number);
    res.json({ ok: true, result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
