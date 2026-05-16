export type Role = 'admin' | 'cashier';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  active: boolean;
  avatar_url?: string | null;
  phone_number?: string | null;
  updated_at?: string | null;
}

export type UnitType = 'tablet' | 'strip' | 'box' | 'bottle' | 'syrup';

export interface Product {
  id: string;
  name: string;
  barcode?: string | null;
  unit_type: UnitType;
  quantity: number;
  buying_price: number;
  selling_price: number;
  expiry_date: string | null;
  batch_number: string | null;
  supplier: string | null;
  low_stock_threshold: number;
  unit_conversion: string | null;
  updated_at?: string | null;
}

export interface SaleItem {
  id: string;
  sale_id: string;
  product_id: string;
  quantity: number;
  unit_type: UnitType;
  unit_price: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  user_id: string;
  cashier_name: string;
  total_amount: number;
  total_profit: number;
  created_at: string;
  payment_method: 'cash' | 'mpesa';
}

export interface WhatsappSetting {
  id: string;
  user_id: string;
  phone_number: string;
  enabled: boolean;
  last_sent_at: string | null;
  updated_at: string;
}
