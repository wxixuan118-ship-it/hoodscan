'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  getWatchlist,
  removeWatchlistItem,
  subscribeWatchlist,
  toggleWatchlistItem,
  WatchlistItem,
  WatchlistKind,
} from '@/lib/watchlist';

export default function WatchlistPage() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [kind, setKind] = useState<WatchlistKind>('address');
  const [address, setAddress] = useState('');
  const [label, setLabel] = useState('');
  const [error, setError] = useState('');

  // Alert preferences (local + email notice)
  const [alertEmail, setAlertEmail] = useState('');
  const [alertSaved, setAlertSaved] = useState(false);

  useEffect(() => {
    setItems(getWatchlist());
    try {
      const savedEmail = localStorage.getItem('hoodscan_alert_email') || '';
      if (savedEmail) setAlertEmail(savedEmail);
    } catch {}
    return subscribeWatchlist(() => setItems(getWatchlist()));
  }, []);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const clean = address.trim().toLowerCase();
    if (!/^0x[a-f0-9]{40}$/.test(clean)) {
      setError('Please enter a valid 42-character 0x Robinhood Chain address.');
      return;
    }
    toggleWatchlistItem({
      kind,
      address: clean,
      label: label.trim() || `${clean.slice(0, 8)}…${clean.slice(-4)}`,
    });
    setAddress('');
    setLabel('');
  };

  const handleSaveAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertEmail.trim()) return;
    try {
      localStorage.setItem('hoodscan_alert_email', alertEmail.trim());
    } catch {}
    setAlertSaved(true);
    setTimeout(() => setAlertSaved(false), 3000);
  };

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '3rem 1.5rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.4rem' }}>
          Zero-Login Portfolio Tracker
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: '0 0 0.5rem' }}>
          Robinhood Chain Watchlist
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: '0.96rem', margin: 0, lineHeight: 1.65 }}>
          Bookmark any Robinhood Chain wallet, whale address, or ERC-20 token for instant one-click
          monitoring from the HoodScan homepage. Stored privately in your browser — no wallet
          connection required.
        </p>
      </div>

      {/* Add Form */}
      <form
        onSubmit={handleAdd}
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: '1.5rem',
          marginBottom: '2rem',
          display: 'grid',
          gap: '0.85rem',
        }}
      >
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as WatchlistKind)}
            style={{
              padding: '0.6rem 0.85rem',
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--surface-2)',
              color: 'var(--foreground)',
              fontSize: '0.85rem',
            }}
          >
            <option value="address">Wallet / Contract Address</option>
            <option value="token">ERC-20 Token</option>
          </select>

          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="0x... (42-character Robinhood Chain address)"
            style={{
              flex: '1 1 280px',
              padding: '0.6rem 0.85rem',
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--surface-2)',
              color: 'var(--foreground)',
              fontSize: '0.85rem',
              fontFamily: 'monospace',
            }}
          />

          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Nickname (optional, e.g. Whale #1)"
            style={{
              flex: '0 1 200px',
              padding: '0.6rem 0.85rem',
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--surface-2)',
              color: 'var(--foreground)',
              fontSize: '0.85rem',
            }}
          />

          <button
            type="submit"
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: 8,
              border: 'none',
              background: 'var(--primary)',
              color: '#fff',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            + Add
          </button>
        </div>
        {error && <div style={{ color: '#ef4444', fontSize: '0.82rem' }}>{error}</div>}
      </form>

      {/* Saved Items */}
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: '1.5rem',
          marginBottom: '2rem',
        }}
      >
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem' }}>
          Saved Addresses &amp; Tokens ({items.length})
        </h2>

        {items.length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: 0 }}>
            Your watchlist is empty. Paste any 0x address above or click{' '}
            <strong>☆ Add to Watchlist</strong> on any token or wallet page.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {items.map((item) => (
              <div
                key={`${item.kind}-${item.address}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                  padding: '0.85rem 1rem',
                  borderRadius: 10,
                  background: 'var(--surface-2)',
                  border: '1px solid var(--border)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        padding: '0.15rem 0.45rem',
                        borderRadius: 4,
                        background: 'rgba(255,79,46,0.12)',
                        color: 'var(--primary)',
                        textTransform: 'uppercase',
                      }}
                    >
                      {item.kind}
                    </span>
                    <strong style={{ fontSize: '0.95rem' }}>{item.label}</strong>
                  </div>
                  <code style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{item.address}</code>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <Link
                    href={item.kind === 'token' ? `/token/${item.address}` : `/address/${item.address}`}
                    style={{
                      padding: '0.4rem 0.8rem',
                      borderRadius: 7,
                      background: 'var(--primary)',
                      color: '#fff',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      textDecoration: 'none',
                    }}
                  >
                    Inspect →
                  </Link>
                  <Link
                    href={`/tools?audit=${item.address}`}
                    style={{
                      padding: '0.4rem 0.8rem',
                      borderRadius: 7,
                      border: '1px solid var(--border)',
                      color: 'var(--foreground)',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      textDecoration: 'none',
                    }}
                  >
                    AI Audit
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeWatchlistItem(item.kind, item.address)}
                    style={{
                      padding: '0.4rem 0.7rem',
                      borderRadius: 7,
                      border: '1px solid var(--border)',
                      background: 'transparent',
                      color: 'var(--muted)',
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Alert Early Access Box */}
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: '1.5rem',
        }}
      >
        <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 0.4rem' }}>
          Whale &amp; Gas Price Alerts
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.86rem', margin: '0 0 1rem' }}>
          Save your email to receive notifications when watched wallets move large balances or
          Robinhood Chain gas drops below your target threshold.
        </p>
        <form onSubmit={handleSaveAlert} style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <input
            type="email"
            value={alertEmail}
            onChange={(e) => setAlertEmail(e.target.value)}
            placeholder="you@example.com"
            style={{
              flex: '1 1 240px',
              padding: '0.55rem 0.85rem',
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--surface-2)',
              color: 'var(--foreground)',
              fontSize: '0.85rem',
            }}
          />
          <button
            type="submit"
            style={{
              padding: '0.55rem 1.1rem',
              borderRadius: 8,
              border: 'none',
              background: 'var(--foreground)',
              color: 'var(--background)',
              fontWeight: 700,
              fontSize: '0.84rem',
              cursor: 'pointer',
            }}
          >
            {alertSaved ? '✓ Preferences Saved' : 'Save Alert Email'}
          </button>
        </form>
      </div>
    </div>
  );
}
