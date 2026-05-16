import express from 'express';
import Product from '../models/product.js';
import authMiddleware from '../util/auth-mw.js';
import Audit from '../models/auditLog.js';

const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  const products = await Product.find().sort('name');
  res.json(products);
});

router.post('/', authMiddleware, async (req, res) => {
  // only admin
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  const data = req.body;
  const product = new Product(data);
  await product.save();
  await Audit.create({ user_id: req.user.id, action: 'create_product', resource: 'products', details: { productId: product._id.toString(), name: product.name } });
  res.json(product);
});

export default router;
