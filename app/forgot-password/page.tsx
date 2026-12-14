'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await authClient.emailOtp.sendVerificationOtp({ email, type: 'forget-password' });
      if (result.error) throw new Error(result.error.message || 'Could not send a reset code.');
      setSent(true);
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
        <h1>Forgot your password?</h1>
        <p className="muted" style={{ lineHeight: 1.7, fontSize: 13 }}>Enter the email on your account and we&apos;ll send a 6-digit code to reset your password.</p>
        {!sent ? (
          <form onSubmit={submit}>
            <div className="field">
              <label>Email address</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </div>
            {error && <div className="notice error" role="alert">{error}</div>}
            <button className="button" style={{ width: '100%', marginTop: 16 }} disabled={busy}>{busy ? 'Sending…' : 'Send reset code'}</button>
          </form>
        ) : (
          <div className="notice success" role="status">
            A reset code has been sent to {email}. <button className="quiet-link" onClick={() => router.push(`/reset-password?email=${encodeURIComponent(email)}`)}>Enter the code</button>
          </div>
        )}
        <Link href="/sign-in" className="text-link" style={{ display: 'inline-block', marginTop: 18 }}>Back to sign in</Link>
      </div>
    </main>
  );
}
