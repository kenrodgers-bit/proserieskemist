import express from 'express';
import Audit from '../models/auditLog.js';
import authMiddleware from '../util/auth-mw.js';

const router = express.Router();

router.post('/', authMiddleware, async (req, res) => {
  const { action, resource, details } = req.body;
  try {
    const a = await Audit.create({ user_id: req.user.id, action, resource, details });
    res.json(a);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
