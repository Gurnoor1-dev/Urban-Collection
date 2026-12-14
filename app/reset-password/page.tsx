'use client';
import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState(params.get('email') || '');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await authClient.emailOtp.resetPassword({ email, otp, password });
      if (result.error) throw new Error(result.error.message || 'That code is invalid or has expired.');
      setDone(true);
      setTimeout(() => router.push('/sign-in'), 1800);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="shell auth-wrap">
      <div className="auth-card">
        <span className="eyebrow">Account recovery</span>
        <h1>Reset your password.</h1>
        <p className="muted" style={{ lineHeight: 1.7, fontSize: 13 }}>Enter the 6-digit code we emailed you, along with a new password.</p>
        {!done ? (
          <form onSubmit={submit}>
            <div className="field">
              <label>Email address</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </div>
            <div className="field">
              <label>6-digit code</label>
              <input required inputMode="numeric" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} />
            </div>
            <div className="field">
              <label>New password</label>
              <input required type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
            </div>
            {error && <div className="notice error" role="alert">{error}</div>}
            <button className="button" style={{ width: '100%', marginTop: 16 }} disabled={busy}>{busy ? 'Resetting…' : 'Reset password'}</button>
          </form>
        ) : (
          <div className="notice success" role="status">Your password has been reset. Redirecting you to sign in…</div>
        )}
        <Link href="/forgot-password" className="text-link" style={{ display: 'inline-block', marginTop: 18 }}>Request a new code</Link>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
