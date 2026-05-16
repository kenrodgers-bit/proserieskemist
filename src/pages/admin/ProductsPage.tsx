import { useEffect, useState } from 'react';
import { useAuth } from '../../lib/auth';
import api from '../../lib/api';
import type { Product, UnitType } from '../../types';
import { formatKsh } from '../../lib/currency';

const unitOptions: UnitType[] = ['tablet', 'strip', 'box', 'bottle', 'syrup'];

export default function ProductsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState({
    name: '',
    quantity: 0,
    unit_type: 'tablet' as UnitType,
    buying_price: 0,
    selling_price: 0,
    expiry_date: '',
    batch_number: '',
    supplier: '',
    low_stock_threshold: 10,
    unit_conversion: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadProducts = async () => {
      const data = await api.getProducts();
      setProducts((data || []).map((p: any) => ({ ...p, id: p._id || p.id })));
      setLoading(false);
    };
    loadProducts();
  }, []);

  const addProduct = async () => {
    setSaving(true);
    const created = await api.createProduct({
      name: form.name,
      quantity: form.quantity,
      unit_type: form.unit_type,
      buying_price: form.buying_price,
      selling_price: form.selling_price,
      expiry_date: form.expiry_date || null,
      batch_number: form.batch_number || null,
      supplier: form.supplier || null,
      low_stock_threshold: form.low_stock_threshold,
      unit_conversion: form.unit_conversion || null
    });
    if (created) {
      const data = await api.getProducts();
      setProducts((data || []).map((p: any) => ({ ...p, id: p._id || p.id })));
      setForm({
        name: '',
        quantity: 0,
        unit_type: 'tablet',
        buying_price: 0,
        selling_price: 0,
        expiry_date: '',
        batch_number: '',
        supplier: '',
        low_stock_threshold: 10,
        unit_conversion: ''
      });
    }
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-500">Stock and product management</p>
            <h2 className="text-2xl font-semibold">Add new medicine stock</h2>
          </div>
          <p className="rounded-2xl bg-slate-100 px-4 py-2 text-sm text-slate-700">Sell with accuracy</p>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <input
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="Product name"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-primary"
          />
          <input
            type="number"
            min="0"
            value={form.quantity}
            onChange={(event) => setForm((prev) => ({ ...prev, quantity: Number(event.target.value) }))}
            placeholder="Quantity"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-primary"
          />
          <select
            value={form.unit_type}
            onChange={(event) => setForm((prev) => ({ ...prev, unit_type: event.target.value as UnitType }))}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-primary"
          >
            {unitOptions.map((unit) => (
              <option key={unit} value={unit}>{unit}</option>
            ))}
          </select>
          <input
            type="number"
            min="0"
            value={form.buying_price}
            onChange={(event) => setForm((prev) => ({ ...prev, buying_price: Number(event.target.value) }))}
            placeholder="Buying price"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-primary"
          />
          <input
            type="number"
            min="0"
            value={form.selling_price}
            onChange={(event) => setForm((prev) => ({ ...prev, selling_price: Number(event.target.value) }))}
            placeholder="Selling price"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-primary"
          />
          <input
            type="date"
            value={form.expiry_date}
            onChange={(event) => setForm((prev) => ({ ...prev, expiry_date: event.target.value }))}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-primary"
          />
          <input
            value={form.batch_number}
            onChange={(event) => setForm((prev) => ({ ...prev, batch_number: event.target.value }))}
            placeholder="Batch number"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-primary"
          />
          <input
            value={form.supplier}
            onChange={(event) => setForm((prev) => ({ ...prev, supplier: event.target.value }))}
            placeholder="Supplier"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-primary"
          />
          <input
            type="number"
            min="0"
            value={form.low_stock_threshold}
            onChange={(event) => setForm((prev) => ({ ...prev, low_stock_threshold: Number(event.target.value) }))}
            placeholder="Low stock threshold"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-primary"
          />
          <input
            value={form.unit_conversion}
            onChange={(event) => setForm((prev) => ({ ...prev, unit_conversion: event.target.value }))}
            placeholder="Unit conversion (e.g. 1 box = 10 strips)"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-primary lg:col-span-3"
          />
        </div>

        <button
          type="button"
          disabled={saving || !form.name}
          onClick={addProduct}
          className="mt-5 rounded-3xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Add product stock'}
        </button>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-500">Inventory</p>
            <h2 className="text-2xl font-semibold">Current products</h2>
          </div>
          <p className="text-sm text-slate-500">Add, edit, and monitor stock levels.</p>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-slate-500">Loading inventory…</p>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm text-slate-700">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Qty</th>
                  <th className="py-3 px-4">Unit</th>
                  <th className="py-3 px-4">Sell</th>
                  <th className="py-3 px-4">Expiry</th>
                  <th className="py-3 px-4">Supplier</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-b border-slate-200">
                    <td className="py-4 px-4 font-medium text-slate-900">{product.name}</td>
                    <td className="py-4 px-4">{product.quantity}</td>
                    <td className="py-4 px-4">{product.unit_type}</td>
                    <td className="py-4 px-4">{formatKsh(product.selling_price)}</td>
                    <td className="py-4 px-4">{product.expiry_date ?? '—'}</td>
                    <td className="py-4 px-4">{product.supplier || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
