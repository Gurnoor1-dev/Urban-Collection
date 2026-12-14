'use client';
import { useState } from 'react';
import { authClient } from '@/lib/auth-client';

type Profile = { name: string; email: string; phone: string | null; gender: string | null };

export function ProfileForm({ profile }: { profile: Profile }) {
  const [form, setForm] = useState({ name: profile.name, phone: profile.phone || '', gender: profile.gender || '' });
  const [status, setStatus] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const [pw, setPw] = useState({ current: '', next: '' });
  const [pwStatus, setPwStatus] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [pwError, setPwError] = useState('');

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setStatus('busy');
    setErrorMsg('');
    try {
      const res = await fetch('/api/profile', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not update your profile.');
      setStatus('done');
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong.');
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwStatus('busy');
    setPwError('');
    try {
      const result = await authClient.changePassword({ currentPassword: pw.current, newPassword: pw.next, revokeOtherSessions: true });
      if (result.error) throw new Error(result.error.message || 'Could not change your password.');
      setPwStatus('done');
      setPw({ current: '', next: '' });
    } catch (err) {
      setPwStatus('error');
      setPwError(err instanceof Error ? err.message : 'Something went wrong.');
    }
  }

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <form className="form-card" onSubmit={saveProfile}>
        <span className="eyebrow">Personal details</span>
        <div className="two-col" style={{ marginTop: 14 }}>
          <div className="field"><label>Full name</label><input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
          <div className="field"><label>Email</label><input value={profile.email} disabled /></div>
        </div>
        <div className="two-col">
          <div className="field"><label>Phone number</label><input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="9876543210" /></div>
          <div className="field">
            <label>Gender</label>
            <select value={form.gender} onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}>
              <option value="">Prefer not to say</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="non_binary">Non-binary</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </div>
        </div>
        {status === 'error' && <div className="notice error" style={{ margin: '10px 0' }}>{errorMsg}</div>}
        {status === 'done' && <div className="notice success" style={{ margin: '10px 0' }}>Your profile has been updated.</div>}
        <button className="button small" disabled={status === 'busy'}>{status === 'busy' ? 'Saving…' : 'Save changes'}</button>
      </form>

      <form className="form-card" onSubmit={changePassword}>
        <span className="eyebrow">Change password</span>
        <div className="two-col" style={{ marginTop: 14 }}>
          <div className="field"><label>Current password</label><input required type="password" value={pw.current} onChange={(e) => setPw((f) => ({ ...f, current: e.target.value }))} autoComplete="current-password" /></div>
          <div className="field"><label>New password</label><input required type="password" minLength={8} value={pw.next} onChange={(e) => setPw((f) => ({ ...f, next: e.target.value }))} autoComplete="new-password" /></div>
        </div>
        {pwStatus === 'error' && <div className="notice error" style={{ margin: '10px 0' }}>{pwError}</div>}
        {pwStatus === 'done' && <div className="notice success" style={{ margin: '10px 0' }}>Your password has been changed.</div>}
        <button className="button small" disabled={pwStatus === 'busy'}>{pwStatus === 'busy' ? 'Updating…' : 'Change password'}</button>
      </form>
    </div>
  );
}
