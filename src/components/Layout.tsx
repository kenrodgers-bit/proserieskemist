import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { formatKsh } from '../lib/currency';

const navItems = [
  { label: 'POS', path: '/pos', roles: ['admin', 'cashier'] },
  { label: 'Sales', path: '/sales-history', roles: ['admin', 'cashier'] },
  { label: 'Profile', path: '/profile', roles: ['admin', 'cashier'] }
];

const adminItems = [
  { label: 'Dashboard', path: '/admin/dashboard' },
  { label: 'Products', path: '/admin/products' },
  { label: 'Staff', path: '/admin/staff' },
  { label: 'Reports', path: '/admin/reports' },
  { label: 'WhatsApp Reports', path: '/admin/whatsapp' }
];

export default function Layout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="md:flex md:min-h-screen">
        <aside className="bg-white border-r border-slate-200 md:w-72 lg:w-80">
          <div className="px-6 py-8">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-primary flex items-center justify-center text-white font-semibold">KP</div>
              <div>
                <p className="text-lg font-semibold">KemistPOS</p>
                <p className="text-sm text-slate-500">Chemist sales & stock</p>
              </div>
            </Link>
          </div>

          <nav className="space-y-2 px-4 pb-6">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `block rounded-2xl px-4 py-3 text-sm font-medium ${isActive ? 'bg-primary text-white' : 'text-slate-700 hover:bg-slate-100'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {user?.role === 'admin' && (
            <div className="border-t border-slate-200 px-4 py-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Admin tools</p>
              <div className="mt-3 space-y-2">
                {adminItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `block rounded-2xl px-4 py-3 text-sm font-medium ${isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-700 hover:bg-slate-100'}`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          )}

          <div className="mt-auto px-4 py-6">
            <button
              type="button"
              onClick={async () => {
                await signOut();
                navigate('/login');
              }}
              className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Sign out
            </button>
          </div>
        </aside>

        <main className="flex-1 px-4 py-6 md:px-8">
          <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm text-slate-500">Welcome back, {user?.full_name}</p>
              <h1 className="text-2xl font-semibold text-slate-900">Manage your chemist with confidence</h1>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Available balance</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">{formatKsh(0)}</p>
            </div>
          </header>

          <Outlet />
        </main>
      </div>
    </div>
  );
}
