import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { formatKsh } from '../../lib/currency';

const PHONE_REGEX = /^(?:\+254|0)7\d{8}$/;

export default function WhatsappReportsPage() {
  const [settings, setSettings] = useState<{ phone_number: string; enabled: boolean; last_sent_at: string | null } | null>(null);
  const [phone, setPhone] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      const data = await api.getWhatsappSettings();
      if (data) {
        setSettings(data);
        setPhone(data.phone_number);
        setEnabled(data.enabled);
      }
    };
    loadSettings();
  }, []);

  const saveSettings = async () => {
    if (!PHONE_REGEX.test(phone)) {
      setStatus('Enter a valid Kenyan phone number');
      return;
    }
    setSaving(true);
    const payload = { phone_number: phone, enabled };
    try {
      await api.saveWhatsappSettings(payload);
      setStatus('WhatsApp report settings saved.');
      setSettings({ ...settings, phone_number: phone, enabled });
    } catch (err) {
      setStatus('Unable to save settings.');
    }
    setSaving(false);
  };

  const sendNow = async () => {
    setSaving(true);
    setStatus('Sending report…');
    try {
      await api.sendWhatsappNow({ phone_number: phone });
      setStatus('Report requested successfully.');
    } catch (err) {
      setStatus('Send failed. Check provider credentials.');
    }
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-500">WhatsApp reporting</p>
            <h2 className="text-2xl font-semibold">Daily business alerts</h2>
          </div>
          <p className="rounded-2xl bg-slate-100 px-4 py-2 text-sm text-slate-700">Admin-only</p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+254712345678"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-primary"
          />
          <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} />
            <span className="text-sm text-slate-700">Enable automated reports</span>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            onClick={saveSettings}
            disabled={saving}
            className="rounded-3xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
          >
            Save settings
          </button>
          <button
            onClick={sendNow}
            disabled={saving || !phone}
            className="rounded-3xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 disabled:opacity-60"
          >
            Send report now
          </button>
        </div>

        {status && <p className="mt-4 text-sm text-slate-600">{status}</p>}

        <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <p className="text-sm text-slate-500">Last report sent</p>
          <p className="mt-2 text-lg font-semibold text-slate-900">{settings?.last_sent_at ? new Date(settings.last_sent_at).toLocaleString('en-KE') : 'No reports sent yet'}</p>
        </div>
      </section>
    </div>
  );
}
