-- Seed data for KemistPOS

insert into profiles (id, email, full_name, role, active)
values
  ('00000000-0000-0000-0000-000000000001', 'admin@chemistpos.co.ke', 'Owner Admin', 'admin', true),
  ('00000000-0000-0000-0000-000000000002', 'cashier@chemistpos.co.ke', 'Cashier Ken', 'cashier', true);

insert into products (name, unit_type, quantity, buying_price, selling_price, expiry_date, batch_number, supplier, low_stock_threshold, unit_conversion)
values
  ('Paracetamol Tablets', 'tablet', 250, 10, 18, '2026-12-01', 'BATCH01', 'Kenya Pharma', 20, '1 strip = 10 tablets'),
  ('Cetirizine Syrup', 'syrup', 30, 220, 350, '2026-08-15', 'BATCH02', 'HealthCo', 5, null),
  ('Amoxicillin Capsules', 'strip', 60, 340, 520, '2026-11-10', 'BATCH03', 'Pharmex', 10, '1 box = 10 strips'),
  ('Vitamin C Tablets', 'box', 20, 250, 420, '2027-04-20', 'BATCH04', 'WellCare', 5, '1 box = 10 strips'),
  ('Piriton Syrup', 'syrup', 8, 250, 420, '2026-09-05', 'BATCH05', 'SafeHealth', 3, null);

insert into whatsapp_settings (user_id, phone_number, enabled, last_sent_at)
values
  ('00000000-0000-0000-0000-000000000001', '+254712345678', true, null);
