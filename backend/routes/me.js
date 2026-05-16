import express from 'express';
import authMw from '../util/auth-mw.js';
import User from '../models/user.js';

const router = express.Router();

router.get('/me', authMw, async (req, res) => {
  const userId = req.user.sub;
  const user = await User.findById(userId).select('-password_hash');
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

export default router;
