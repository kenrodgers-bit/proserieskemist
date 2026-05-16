import { useMemo, useState } from 'react';
import { useAuth } from '../../lib/auth';
import { formatKsh } from '../../lib/currency';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [photoUrl, setPhotoUrl] = useState(user?.avatar_url || '');
  const [password, setPassword] = useState('');

  const roleLabel = useMemo(() => {
    if (user?.role === 'admin') return 'Owner / Admin';
    return 'Cashier / Staff';
  }, [user?.role]);

  const uploadAvatar = async (file: File) => {
    setSaving(true);
    setMessage('');
    try {
      setMessage('Avatar upload not yet implemented.');
    } catch (error) {
      setMessage('Could not upload photo.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordUpdate = async () => {
    if (!password || !user) return;
    setSaving(true);
    setMessage('');
    setMessage('Password change not available in this build.');
    setPassword('');
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">My profile</h2>
        <p className="mt-2 text-sm text-slate-500">View and update your account details.</p>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Name</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">{user?.full_name}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Email</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">{user?.email}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Role</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">{roleLabel}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Status</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">{user?.active ? 'Active' : 'Inactive'}</p>
            </div>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex items-center gap-4">
              <div className="h-24 w-24 overflow-hidden rounded-3xl bg-slate-200">
                {photoUrl ? <img src={photoUrl} alt="avatar" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-slate-500">No image</div>}
              </div>
              <div>
                <p className="font-semibold">Profile photo</p>
                <p className="text-sm text-slate-500">Upload a new photo for your user account.</p>
              </div>
            </div>
            <label className="mt-5 flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-primary">
              <span>{saving ? 'Uploading…' : 'Choose photo'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) uploadAvatar(file);
                }}
              />
            </label>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Change password</h2>
        <p className="mt-2 text-sm text-slate-500">Update your password for secure access.</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <input
            type="password"
            placeholder="New password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-primary"
          />
          <button
            disabled={saving || !password}
            type="button"
            onClick={handlePasswordUpdate}
            className="rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Update password'}
          </button>
        </div>
        {message && <p className="mt-4 text-sm text-slate-600">{message}</p>}
      </div>
    </div>
  );
}
