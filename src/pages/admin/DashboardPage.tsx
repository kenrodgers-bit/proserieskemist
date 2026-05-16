import { useEffect, useMemo, useState } from 'react';
import api from '../../lib/api';
import { formatKsh } from '../../lib/currency';

export default function DashboardPage() {
  const [totalSales, setTotalSales] = useState(0);
  const [profit, setProfit] = useState(0);
  const [transactions, setTransactions] = useState(0);
  const [lowStock, setLowStock] = useState(0);
  const [stockValue, setStockValue] = useState(0);

  useEffect(() => {
    const loadMetrics = async () => {
      const sales = await api.getSales();
      const products = await api.getProducts();
      const low = (products || []).filter((p: any) => p.quantity < p.low_stock_threshold);

      setTotalSales((sales || []).reduce((sum: number, sale: any) => sum + (sale.total_amount ?? 0), 0));
      setProfit((sales || []).reduce((sum: number, sale: any) => sum + (sale.total_profit ?? 0), 0));
      setTransactions((sales || []).length);
      setLowStock(low.length);
      setStockValue((products || []).reduce((sum: number, product: any) => sum + (product.quantity * product.buying_price), 0));
    };
    loadMetrics();
  }, []);

  const cards = useMemo(
    () => [
      { label: 'Total sales', value: formatKsh(totalSales), detail: 'All-time cash register' },
      { label: 'Profit', value: formatKsh(profit), detail: 'Revenue after cost' },
      { label: 'Transactions', value: transactions.toString(), detail: 'Completed sales' },
      { label: 'Low stock alerts', value: lowStock.toString(), detail: 'Products below threshold' },
      { label: 'Stock value', value: formatKsh(stockValue), detail: 'Current inventory worth' }
    ],
    [profit, lowStock, stockValue, totalSales, transactions]
  );

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-500">Owner dashboard</p>
            <h1 className="text-3xl font-semibold">Business snapshot</h1>
          </div>
          <p className="rounded-2xl bg-slate-100 px-4 py-2 text-sm text-slate-700">Monday–Friday reports at 7:00 PM EAT</p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <div key={card.label} className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
              <p className="text-sm text-slate-500">{card.label}</p>
              <p className="mt-3 text-3xl font-semibold text-slate-900">{card.value}</p>
              <p className="mt-2 text-sm text-slate-500">{card.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Low stock alerts</h2>
          <p className="mt-2 text-sm text-slate-500">Track products that need restocking.</p>
          <div className="mt-4 space-y-3">
            <p className="text-sm text-slate-600">Connect to inventory to see live alerts.</p>
          </div>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Expiry watch</h2>
          <p className="mt-2 text-sm text-slate-500">Prevent expired medicine from selling.</p>
          <div className="mt-4 space-y-3">
            <p className="text-sm text-slate-600">Expiry management is essential for compliance.</p>
          </div>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Staff activity</h2>
          <p className="mt-2 text-sm text-slate-500">Monitor cashier performance and logins.</p>
          <div className="mt-4 space-y-3">
            <p className="text-sm text-slate-600">Support fast workflows for busy pharmacies.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
