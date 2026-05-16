import { serve } from 'https://deno.land/std@0.238.0/http/server.ts';
import { SupabaseClient, createClient } from 'https://esm.sh/@supabase/supabase-js@2.28.1';

const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const whatsappApiBase = Deno.env.get('WHATSAPP_API_BASE');
const whatsappApiKey = Deno.env.get('WHATSAPP_API_KEY');

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase service role credentials');
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function sendReport(payload: { phone_number: string }) {
  const { phone_number } = payload;
  if (!whatsappApiBase || !whatsappApiKey) {
    throw new Error('Missing WhatsApp provider configuration');
  }

  const summary = await buildReportMessage();

  const response = await fetch(`${whatsappApiBase}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${whatsappApiKey}`
    },
    body: JSON.stringify({ to: phone_number, type: 'text', text: { body: summary } })
  });

  return response.json();
}

async function buildReportMessage() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const { data: sales } = await supabase
    .from('sales')
    .select('total_amount,total_profit,created_at')
    .gte('created_at', today.toISOString());

  const { data: products } = await supabase.rpc('best_selling_products', { limit: 5 });
  const { data: low } = await supabase.from('products').select('name,quantity').lt('quantity', 'low_stock_threshold').limit(5);
  const { data: stockList } = await supabase.from('products').select('quantity,buying_price');

  const totalSales = sales?.reduce((sum: any, row: any) => sum + (row.total_amount ?? 0), 0) ?? 0;
  const totalProfit = sales?.reduce((sum: any, row: any) => sum + (row.total_profit ?? 0), 0) ?? 0;
  const transactions = sales?.length ?? 0;
  const bestProducts = (products as { name: string }[] | null)?.map((row) => row.name).slice(0, 5) ?? [];
  const lowStock = (low as any[] | null) ?? [];
  const stockValue = stockList?.reduce((sum: any, row: any) => sum + (row.quantity * row.buying_price), 0) ?? 0;

  return [`CHEMIST DAILY REPORT`, `Date: ${today.toLocaleDateString('en-GB')}`, ``, `Total Sales: KSh ${totalSales}`, `Profit: KSh ${totalProfit}`, `Transactions: ${transactions}`, ``, `Top Products:`, ...bestProducts.map((product, index) => `${index + 1}. ${product}`), ``, `Low Stock Alerts:`, ...lowStock.map((item: any) => `- ${item.name}: ${item.quantity} left`), ``, `Current Stock Value: KSh ${stockValue}`, ``, `Generated automatically at 7:00 PM`].join('\n');
}

serve(async (req) => {
  try {
    const data = await req.json();
    const result = await sendReport(data);
    return new Response(JSON.stringify({ success: true, result }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, message: error.message }), { status: 500 });
  }
});
