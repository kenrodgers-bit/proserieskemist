import express from 'express';
import Sale from '../models/sale.js';
import Product from '../models/product.js';
import authMiddleware from '../util/auth-mw.js';
import Audit from '../models/auditLog.js';

const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  const query = {};
  if (req.user.role === 'cashier') query.user_id = req.user.id;
  const sales = await Sale.find(query).sort({ created_at: -1 });
  res.json(sales);
});

router.post('/', authMiddleware, async (req, res) => {
  // create sale, decrement stock, save items
  const { items, payment_method } = req.body;
  if (!items || !items.length) return res.status(400).json({ error: 'No items' });

  let total = 0;
  let totalProfit = 0;

  const session = await Product.db.startSession();
  session.startTransaction();
  try {
    for (const it of items) {
      const product = await Product.findById(it.product_id).session(session);
      if (!product) throw new Error('Product not found');
      if (product.quantity < it.quantity) throw new Error(`Not enough stock for ${product.name}`);
      product.quantity -= it.quantity;
      await product.save({ session });
      total += it.subtotal;
      totalProfit += (it.unit_price - product.buying_price) * it.quantity;
    }

    const sale = new Sale({ user_id: req.user.id, cashier_name: req.user.full_name, total_amount: total, total_profit: totalProfit, payment_method, items });
    await sale.save({ session });

    await Audit.create([{ user_id: req.user.id, action: 'create_sale', resource: 'sales', details: { saleId: sale._id, total, items: items.length } }], { session });

    await session.commitTransaction();
    session.endSession();
    res.json(sale);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ error: err.message });
  }
});

export default router;
