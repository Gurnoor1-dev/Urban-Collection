'use client';
import { useEffect, useState } from 'react';
import { StarRating } from './star-rating';

type Review = { id: string; rating: number; title: string | null; body: string; authorName: string; createdAt: string };

export function ProductReviews({ productId }: { productId: string }) {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [average, setAverage] = useState(0);
  const [count, setCount] = useState(0);
  const [form, setForm] = useState({ rating: 5, title: '', body: '' });
  const [status, setStatus] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  function load() {
    fetch(`/api/reviews?productId=${productId}`).then((r) => r.json()).then((d) => {
      setReviews(d.reviews || []);
      setAverage(d.average || 0);
      setCount(d.count || 0);
    });
  }

  useEffect(() => { load(); }, [productId]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('busy');
    setErrorMsg('');
    try {
      const res = await fetch('/api/reviews', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productId, ...form }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit your review.');
      setStatus('done');
      setForm({ rating: 5, title: '', body: '' });
      load();
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong.');
    }
  }

  return (
    <div>
      <div className="review-summary">
        <strong>{average.toFixed(1)}</strong>
        <div>
          <StarRating value={average} size={16} />
          <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>{count} {count === 1 ? 'review' : 'reviews'}</div>
        </div>
      </div>

      {reviews?.map((r) => (
        <div key={r.id} className="review-card">
          <div className="review-head">
            <StarRating value={r.rating} />
            <span className="review-date">{new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          </div>
          {r.title && <div className="review-title">{r.title}</div>}
          <p className="review-body">{r.body}</p>
          <span className="review-author">{r.authorName}</span>
        </div>
      ))}
      {reviews && reviews.length === 0 && <p className="muted" style={{ fontSize: 13, padding: '18px 0' }}>No reviews yet — be the first to share your experience.</p>}

      <details className="accordion-item" style={{ marginTop: 24, borderTop: '1px solid var(--line)' }}>
        <summary>Write a review</summary>
        <form onSubmit={submit} className="accordion-body">
          <div className="field">
            <label>Rating</label>
            <select value={form.rating} onChange={(e) => setForm((f) => ({ ...f, rating: Number(e.target.value) }))}>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
            </select>
          </div>
          <div className="field">
            <label>Title (optional)</label>
            <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} maxLength={120} />
          </div>
          <div className="field">
            <label>Your review</label>
            <textarea required minLength={10} rows={4} value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} />
          </div>
          {status === 'error' && <div className="notice error" style={{ marginBottom: 12 }}>{errorMsg}</div>}
          {status === 'done' && <div className="notice success" style={{ marginBottom: 12 }}>Thanks — your review has been posted.</div>}
          <button className="button small" disabled={status === 'busy'}>{status === 'busy' ? 'Submitting…' : 'Submit review'}</button>
          <p className="muted" style={{ fontSize: 11, marginTop: 10 }}>Only customers with a delivered order for this product can leave a review.</p>
        </form>
      </details>
    </div>
  );
}
