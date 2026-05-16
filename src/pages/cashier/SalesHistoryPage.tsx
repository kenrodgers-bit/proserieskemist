import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { useAuth } from '../../lib/auth';
import type { Sale } from '../../types';
import { formatKsh } from '../../lib/currency';

export default function SalesHistoryPage() {
  const { user } = useAuth();
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSales = async () => {
      const data = await api.getSales();
      setSales(data ?? []);
      setLoading(false);
    };
    fetchSales();
  }, [user]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-slate-500">Sales history</p>
            <h2 className="text-2xl font-semibold">Recent transactions</h2>
          </div>
          <p className="rounded-2xl bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">{user?.role === 'admin' ? 'Admin view' : 'Cashier sales'}</p>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-slate-500">Loading sales…</p>
        ) : sales.length === 0 ? (
          <p className="mt-6 text-sm text-slate-500">No completed transactions yet.</p>
        ) : (
          <div className="mt-6 space-y-4">
            {sales.map((sale) => (
              <div key={sale.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{new Date(sale.created_at).toLocaleString('en-GB')}</p>
                    <p className="mt-1 text-lg font-semibold text-slate-900">{sale.cashier_name}</p>
                  </div>
                  <div className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm">
                    {formatKsh(sale.total_amount)}
                  </div>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-white p-4 text-sm text-slate-700 shadow-sm">
                    <p className="text-slate-500">Profit</p>
                    <p className="mt-1 font-semibold">{formatKsh(sale.total_profit)}</p>
                  </div>
                  <div className="rounded-2xl bg-white p-4 text-sm text-slate-700 shadow-sm">
                    <p className="text-slate-500">Payment method</p>
                    <p className="mt-1 font-semibold">{sale.payment_method.toUpperCase()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
