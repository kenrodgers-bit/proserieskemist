import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { useAuth } from '../../lib/auth';
import type { UserProfile, Role } from '../../types';

const ROLES: Role[] = ['admin', 'cashier'];

export default function StaffPage() {
  const { user } = useAuth();
  const [staff, setStaff] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ full_name: '', email: '', role: 'cashier' });

  useEffect(() => {
    const loadStaff = async () => {
      const data = await api.getStaff();
      setStaff(data ?? []);
      setLoading(false);
    };
    loadStaff();
  }, []);

  const createStaff = async () => {
    setCreating(true);
    try {
      await api.createStaff({ ...form, password: 'Welcome123!' });
      setForm({ full_name: '', email: '', role: 'cashier' });
      const data = await api.getStaff();
      setStaff(data ?? []);
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (id: string, active: boolean) => {
    await api.toggleStaff(id);
    setStaff((current) => current.map((item) => (item.id === id ? { ...item, active: !item.active } : item)));
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-500">Staff management</p>
            <h2 className="text-2xl font-semibold">Add or edit cashier accounts</h2>
          </div>
          <p className="rounded-2xl bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">Admins only</p>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <input
            placeholder="Full name"
            value={form.full_name}
            onChange={(event) => setForm((prev) => ({ ...prev, full_name: event.target.value }))}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-primary"
          />
          <input
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-primary"
          />
          <select
            value={form.role}
            onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value }))}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-primary"
          >
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={createStaff}
          disabled={creating || !form.full_name || !form.email}
          className="mt-4 rounded-3xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {creating ? 'Creating…' : 'Create staff account'}
        </button>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Staff list</h2>
        <p className="mt-2 text-sm text-slate-500">Activate, deactivate, or update roles as needed.</p>

        {loading ? (
          <p className="mt-6 text-sm text-slate-500">Loading staff records…</p>
        ) : (
          <div className="mt-6 space-y-3">
            {staff.map((user) => (
              <div key={user.id} className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-slate-900">{user.full_name}</p>
                  <p className="text-sm text-slate-500">{user.email}</p>
                  <p className="mt-1 text-sm text-slate-600">{user.role.toUpperCase()} • {user.active ? 'Active' : 'Inactive'}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => toggleActive(user.id, user.active)}
                    className="rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm"
                  >
                    {user.active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    className="rounded-2xl bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-400"
                  >
                    Reset password
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
