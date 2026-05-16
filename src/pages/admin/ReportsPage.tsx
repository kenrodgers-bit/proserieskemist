import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { formatKsh } from '../../lib/currency';

export default function ReportsPage() {
  const [salesToday, setSalesToday] = useState(0);
  const [profitToday, setProfitToday] = useState(0);
  const [transactions, setTransactions] = useState(0);
  const [bestProducts, setBestProducts] = useState<string[]>([]);
  const [lowStock, setLowStock] = useState(0);
  const [expired, setExpired] = useState(0);

  useEffect(() => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const isoStart = startOfDay.toISOString();

    const loadReports = async () => {
      const sales = await api.getSales();
      const products = await api.getProducts();
      const todays = (sales || []).filter((s: any) => new Date(s.created_at) >= new Date(isoStart));

      setSalesToday((todays || []).reduce((sum: number, record: any) => sum + (record.total_amount ?? 0), 0));
      setProfitToday((todays || []).reduce((sum: number, record: any) => sum + (record.total_profit ?? 0), 0));
      setTransactions((todays || []).length);

      // compute best-selling products
      const counts: Record<string, number> = {};
      for (const s of sales || []) {
        for (const it of s.items || []) counts[it.product_id] = (counts[it.product_id] || 0) + (it.quantity || 0);
      }
      const bestIds = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5).map((r) => r[0]);
      const bestNames = (products || []).filter((p: any) => bestIds.includes(p._id || p.id)).map((p: any) => p.name);
      setBestProducts(bestNames);

      const low = (products || []).filter((p: any) => p.quantity < p.low_stock_threshold);
      const expiredProducts = (products || []).filter((p: any) => p.expiry_date && new Date(p.expiry_date) < new Date());

      setLowStock(low.length);
      setExpired(expiredProducts.length);
    };
    loadReports();
  }, []);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold">Reports</h2>
        <p className="mt-2 text-sm text-slate-500">A snapshot of daily performance and stock alerts.</p>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm text-slate-500">Total sales today</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">{formatKsh(salesToday)}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm text-slate-500">Profit today</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">{formatKsh(profitToday)}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm text-slate-500">Transactions</p>
            <p className="mt-4 text-3xl font-semibold text-slate-900">{transactions}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold">Best-selling products</h3>
          <ul className="mt-4 space-y-2 text-slate-700">
            {bestProducts.length === 0 ? <li className="text-sm text-slate-500">No sales yet.</li> : bestProducts.map((product) => <li key={product}>{product}</li>)}
          </ul>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold">Low stock</h3>
          <p className="mt-4 text-3xl font-semibold text-slate-900">{lowStock}</p>
          <p className="mt-2 text-sm text-slate-500">Products below their threshold.</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold">Expired products</h3>
          <p className="mt-4 text-3xl font-semibold text-slate-900">{expired}</p>
          <p className="mt-2 text-sm text-slate-500">Products past expiry date.</p>
        </div>
      </section>
    </div>
  );
}
