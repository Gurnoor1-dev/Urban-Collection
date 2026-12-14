'use client';
import { useEffect, useState } from 'react';
import { Wallet } from 'lucide-react';

type Txn = { id: string; type: 'credit' | 'debit'; amountInr: number; reason: string; createdAt: string };

export function WalletPanel({ initialBalance }: { initialBalance: number }) {
  const [balance, setBalance] = useState(initialBalance);
  const [transactions, setTransactions] = useState<Txn[] | null>(null);

  useEffect(() => {
    fetch('/api/wallet').then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) { setBalance(d.balanceInr); setTransactions(d.transactions || []); } }).catch(() => setTransactions([]));
  }, []);

  return (
    <div>
      <div className="balance-card">
        <span><Wallet size={14} style={{ marginRight: 6, verticalAlign: -2 }} />Wallet balance</span>
        <strong>₹{balance.toLocaleString('en-IN')}</strong>
      </div>
      <div className="section-head" style={{ marginTop: 26 }}>
        <div><span className="eyebrow">Activity</span><h2>Transaction history</h2></div>
      </div>
      {!transactions ? (
        <div className="empty">Loading…</div>
      ) : transactions.length === 0 ? (
        <div className="empty"><h3>No transactions yet.</h3><p>Wallet credit from refunds or promotions will show up here.</p></div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Date</th><th>Description</th><th>Amount</th></tr></thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id}>
                  <td>{new Date(t.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td>{t.reason}</td>
                  <td style={{ color: t.type === 'credit' ? 'var(--success)' : 'var(--danger)' }}>{t.type === 'credit' ? '+' : '−'}₹{t.amountInr.toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
