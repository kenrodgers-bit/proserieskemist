const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('kemist_token');
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const text = await res.text();
  try { return JSON.parse(text); } catch { return text; }
}

export const api = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  getProfile: () => request('/auth/me', { method: 'GET' }),
  getProducts: () => request('/products', { method: 'GET' }),
  createProduct: (payload) => request('/products', { method: 'POST', body: JSON.stringify(payload) }),
  getSales: () => request('/sales', { method: 'GET' }),
  createSale: (payload) => request('/sales', { method: 'POST', body: JSON.stringify(payload) }),
  getWhatsappSettings: () => request('/whatsapp/settings', { method: 'GET' }),
  saveWhatsappSettings: (payload) => request('/whatsapp/settings', { method: 'POST', body: JSON.stringify(payload) }),
  sendWhatsappNow: (payload) => request('/whatsapp/send', { method: 'POST', body: JSON.stringify(payload) }),
  getStaff: () => request('/staff', { method: 'GET' }),
  createStaff: (payload) => request('/staff', { method: 'POST', body: JSON.stringify(payload) }),
  toggleStaff: (id) => request(`/staff/${id}/toggle`, { method: 'POST' }),
  createAudit: (payload) => request('/audit', { method: 'POST', body: JSON.stringify(payload) }),
};

export default api;
