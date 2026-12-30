'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getWatchlist, removeWatchlistItem, subscribeWatchlist, WatchlistItem } from '@/lib/watchlist';

export default function WatchlistStrip() {
  const [items, setItems] = useState<WatchlistItem[]>([]);

  useEffect(() => {
    setItems(getWatchlist());
    return subscribeWatchlist(() => setItems(getWatchlist()));
  }, []);

  if (items.length === 0) return null;

  return (
    <section
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: '1rem 1.25rem',
        marginBottom: '2rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          marginBottom: '0.75rem',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ color: 'var(--primary)', fontSize: '1rem' }}>★</span>
          <strong style={{ fontSize: '0.92rem' }}>Your Watchlist ({items.length})</strong>
          <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>Saved locally in your browser</span>
        </div>
        <Link href="/watchlist" style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>
          Manage Watchlist →
        </Link>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {items.slice(0, 8).map((item) => (
          <div
            key={`${item.kind}-${item.address}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              padding: '0.35rem 0.65rem',
              fontSize: '0.8rem',
            }}
          >
            <Link
              href={item.kind === 'token' ? `/token/${item.address}` : `/address/${item.address}`}
              style={{ color: 'var(--foreground)', textDecoration: 'none', fontWeight: 600 }}
            >
              <span style={{ color: 'var(--muted)', fontSize: '0.72rem', marginRight: 5 }}>
                {item.kind === 'token' ? 'TOKEN' : 'WALLET'}
              </span>
              {item.symbol ? `${item.symbol} · ` : ''}
              {item.label}
            </Link>
            <button
              type="button"
              onClick={() => removeWatchlistItem(item.kind, item.address)}
              aria-label="Remove from watchlist"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--muted)',
                cursor: 'pointer',
                padding: 0,
                fontSize: '0.85rem',
              }}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
