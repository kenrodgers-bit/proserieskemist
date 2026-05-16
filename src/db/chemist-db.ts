import Dexie, { Table } from 'dexie';
import type { Product, Sale, SaleItem } from '../types';

export interface OfflineSale {
  id?: string;
  user_id: string;
  cashier_name: string;
  total_amount: number;
  total_profit: number;
  payment_method: 'cash' | 'mpesa';
  created_at: string;
  items: OfflineSaleItem[];
}

export interface OfflineSaleItem extends SaleItem {}

export class ChemistDB extends Dexie {
  products!: Table<Product, string>;
  sales!: Table<OfflineSale, string>;
  pendingSync!: Table<{ id?: string; action: string; payload: any }, string>;

  constructor() {
    super('chemistpos-db');
    this.version(1).stores({
      products: 'id, name, expiry_date, quantity',
      sales: 'id, created_at, user_id',
      pendingSync: '++id, action'
    });
  }

  async enqueueSync(action: string, payload: any) {
    await this.pendingSync.add({ action, payload });
  }

  async markSynced(id: number) {
    await this.pendingSync.delete(id);
  }
}

export const db = new ChemistDB();

export async function syncOfflineSales(syncCallback: (sale: OfflineSale) => Promise<void>) {
  const all = await db.sales.toArray();
  for (const sale of all) {
    await syncCallback(sale);
    if (sale.id) {
      await db.sales.delete(sale.id);
    }
  }
}
