import express from 'express';
import User from '../models/user.js';
import bcrypt from 'bcrypt';
import authMiddleware from '../util/auth-mw.js';

const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  const staff = await User.find().sort('full_name');
  res.json(staff);
});

router.post('/', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  const { full_name, email, role, password } = req.body;
  const hash = await bcrypt.hash(password || 'Welcome123!', 10);
  const user = new User({ full_name, email, role, password_hash: hash, active: true });
  await user.save();
  res.json(user);
});

router.post('/:id/toggle', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: 'Not found' });
  user.active = !user.active;
  await user.save();
  res.json(user);
});

export default router;
