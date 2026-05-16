import { useEffect, useMemo, useState } from 'react';
import api from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { formatKsh } from '../../lib/currency';
import type { Product, SaleItem } from '../../types';

interface CartItem extends SaleItem {
  productName: string;
  buying_price: number;
}

export default function POSPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const filteredProducts = useMemo(
    () => products.filter((product) => product.name.toLowerCase().includes(search.toLowerCase())),
    [products, search]
  );

  const total = useMemo(() => cart.reduce((sum, item) => sum + item.subtotal, 0), [cart]);

  const profit = useMemo(
    () => cart.reduce((sum, item) => sum + (item.unit_price - item.buying_price) * item.quantity, 0),
    [cart]
  );

  useEffect(() => {
    const loadProducts = async () => {
      const data = await api.getProducts();
      setProducts((data || []).map((p: any) => ({ ...p, id: p._id || p.id })));
    };
    loadProducts();
  }, []);

  const addToCart = (product: Product) => {
    setCart((current) => {
      const existing = current.find((item) => item.product_id === product.id);
      if (existing) {
        return current.map((item) =>
          item.product_id === product.id
            ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.unit_price }
            : item
        );
      }
      return [
        ...current,
        {
          id: crypto.randomUUID(),
          sale_id: '',
          product_id: product.id,
          productName: product.name,
          quantity: 1,
          unit_type: product.unit_type,
          unit_price: product.selling_price,
          buying_price: product.buying_price,
          subtotal: product.selling_price
        }
      ];
    });
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    setCart((current) =>
      current
        .map((item) =>
          item.id === itemId
            ? { ...item, quantity, subtotal: item.unit_price * quantity }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleCheckout = async () => {
    if (!user) return;
    if (!cart.length) {
      setMessage('Add items before checkout.');
      return;
    }
    setSaving(true);
    setMessage('');

    const payload = { items: cart.map((item) => ({ product_id: item.product_id, quantity: item.quantity, unit_type: item.unit_type, unit_price: item.unit_price, subtotal: item.subtotal })), payment_method: 'cash' };
    try {
      const result = await api.createSale(payload);
      if (!result || result.error) {
        setMessage('Failed to record sale.');
        setSaving(false);
        return;
      }
    } catch (err) {
      setMessage('Failed to record sale.');
      setSaving(false);
      return;
    }

    setCart([]);
    setMessage('Sale completed. Print receipt or continue selling.');
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <section className="grid gap-5 xl:grid-cols-[1.7fr_1fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-slate-500">Quick sale</p>
              <h2 className="text-2xl font-semibold">Cashier POS</h2>
            </div>
            <div className="rounded-3xl bg-slate-50 px-4 py-3 text-slate-700 shadow-sm">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Total</p>
              <p className="mt-1 text-xl font-semibold">{formatKsh(total)}</p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto]">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search medicines, batch or supplier"
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-primary"
            />
          </div>

          <div className="mt-6 space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {filteredProducts.length === 0 ? (
              <p className="text-sm text-slate-500">No products found. Add stock from admin panel.</p>
            ) : (
              filteredProducts.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => addToCart(product)}
                  className="flex w-full items-center justify-between rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-left transition hover:border-primary hover:bg-slate-100"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{product.name}</p>
                    <p className="text-sm text-slate-500">{product.quantity} {product.unit_type} available</p>
                  </div>
                  <p className="font-semibold text-primary">{formatKsh(product.selling_price)}</p>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Cart</p>
              <h2 className="text-xl font-semibold">Ready to checkout</h2>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">{cart.length} items</span>
          </div>

          <div className="mt-6 space-y-3">
            {cart.length === 0 ? (
              <p className="text-sm text-slate-500">Add products to prepare the bill.</p>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">{item.productName}</p>
                      <p className="text-sm text-slate-500">{item.unit_type}</p>
                    </div>
                    <p className="font-semibold text-slate-700">{formatKsh(item.unit_price)}</p>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="rounded-full bg-white px-3 py-2 text-sm text-slate-700 shadow-sm"
                    >
                      −
                    </button>
                    <span className="text-sm font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="rounded-full bg-white px-3 py-2 text-sm text-slate-700 shadow-sm"
                    >
                      +
                    </button>
                    <div className="ml-auto text-sm text-slate-500">{formatKsh(item.subtotal)}</div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-6 space-y-3 rounded-3xl bg-slate-50 p-4">
            <div className="flex items-center justify-between text-slate-600">
              <span>Items total</span>
              <span>{formatKsh(total)}</span>
            </div>
            <div className="flex items-center justify-between text-slate-700 font-semibold">
              <span>Expected profit</span>
              <span>{formatKsh(profit)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={saving || cart.length === 0}
            onClick={handleCheckout}
            className="mt-4 w-full rounded-3xl bg-primary px-5 py-4 text-base font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Processing sale…' : 'Complete sale'}
          </button>
          <p className="mt-3 text-sm text-slate-500">Select fast checkout for cash payments and keep lines moving.</p>
          {message && <p className="mt-3 text-sm text-emerald-700">{message}</p>}
        </div>
      </section>
    </div>
  );
}
